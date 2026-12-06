import { NextResponse } from 'next/server';
import path from 'path';
import { runTryOnWithFallback } from '../../../lib/tryon';
import { createClient } from '../../../lib/supabase/server';
import { incrementUserTryOns } from '../../../lib/auth/users';
import { checkRateLimit, getClientIp } from '../../../lib/rateLimit';

const ALLOWED_LOCAL_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

export function resolveSafePublicPath(publicDir: string, imageInput: string): string | null {
  if (!imageInput || !imageInput.startsWith('/')) return null;
  const baseDir = path.resolve(publicDir);
  // Normalize and strip leading slashes so path.resolve treats it relative to baseDir
  const relative = imageInput.replace(/^[/\\]+/, '');
  const resolved = path.resolve(baseDir, relative);
  if (!resolved.startsWith(baseDir + path.sep)) {
    return null;
  }
  const ext = path.extname(resolved).toLowerCase();
  if (!ALLOWED_LOCAL_EXTS.has(ext)) {
    return null;
  }
  return resolved;
}

function isValidImageInput(val: unknown): val is string {
  if (typeof val !== 'string' || !val.trim()) return false;
  return (
    val.startsWith('http://') ||
    val.startsWith('https://') ||
    val.startsWith('data:image/') ||
    val.startsWith('/')
  );
}

// Helper: Pass through validated HTTPS/local/data image URIs directly without leaking private images to third-party upload hosts.
async function getPublicUrl(imageInput: string): Promise<string> {
  if (!imageInput) return '';
  if (imageInput.startsWith('/')) {
    const fs = await import('fs');
    const publicDir = path.join(process.cwd(), 'public');
    const filepath = resolveSafePublicPath(publicDir, imageInput);
    if (!filepath || !fs.existsSync(filepath)) return '';
  }
  return imageInput;
}

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);

    // Apply Rate Limiting (Phase 3): 10 try-ons per 10 minutes per IP
    const rateLimit = checkRateLimit(`tryon:${clientIp}`, 10, 10 * 60 * 1000);
    if (!rateLimit.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Rate limit exceeded. Too many virtual try-on requests. Please try again later.',
        },
        {
          status: 429,
          headers: {
            'Retry-After': Math.ceil(rateLimit.resetMs / 1000).toString(),
          },
        }
      );
    }

    const body = await req.json();
    
    // Support both 'personImage' (new) and 'modelImage' (old) variable keys
    const personImage = body.personImage || body.modelImage;
    const garmentImage = body.garmentImage;
    const garmentType = body.garmentType || 'upper';

    if (!isValidImageInput(personImage)) {
      return NextResponse.json(
        { success: false, error: 'Missing or invalid personImage (must be valid URL, image data URI, or local asset).' },
        { status: 400 }
      );
    }

    if (!isValidImageInput(garmentImage)) {
      return NextResponse.json(
        { success: false, error: 'Missing or invalid garmentImage.' },
        { status: 400 }
      );
    }

    // 1. Require verified user session
    const supabase = await createClient();
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user || null;

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required to run virtual try-on.' },
        { status: 401 }
      );
    }

    const isAdmin = user?.email?.toLowerCase() === 'admin@drip.com';
    const tryonsUsed = user?.user_metadata?.tryons_used || 0;

    if (user && !isAdmin && tryonsUsed >= 5) {
      return NextResponse.json(
        { success: false, error: 'You have reached your limit of free virtual try-ons.' },
        { status: 403 }
      );
    }

    console.log(`[API TRY-ON] Formatting images for API providers...`);
    const processedPersonImage = await getPublicUrl(personImage);
    const processedGarmentImage = await getPublicUrl(garmentImage);

    console.log(`[API TRY-ON] Dispatching to multi-provider orchestrator (Category: ${garmentType})...`);
    
    const result = await runTryOnWithFallback({
      personImage: processedPersonImage,
      garmentImage: processedGarmentImage,
      garmentType,
    });

    console.log(`[API TRY-ON] ✓ Completed via ${result.provider} in ${result.durationMs}ms`);

    // Increment usage for authenticated non-admin users
    if (user && !isAdmin) {
      incrementUserTryOns(user.id);
    }

    return NextResponse.json({
      success: true,
      resultUrl: result.resultUrl,
      provider: result.provider,
      durationMs: result.durationMs,
      fallbackUsed: result.fallbackUsed,
    });

  } catch (error: any) {
    console.error('[API TRY-ON] Critical error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error during virtual try-on execution.' },
      { status: 500 }
    );
  }
}
