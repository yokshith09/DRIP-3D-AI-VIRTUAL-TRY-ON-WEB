'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, MessageCircle, Share2, Search, CheckCircle2, SlidersHorizontal, ChevronLeft, Check, X, Send } from 'lucide-react';
import { useProductStore } from '@/store/products';

interface FeedPost {
  id: number;
  user: string;
  verified: boolean;
  avatar: string;
  caption: string;
  image: string;
  likesCount: number;
  comments: string[];
  productId: string;
  isFollowing: boolean;
}

const INITIAL_FEED: FeedPost[] = [
  {
    id: 1,
    user: 'krishna.styles',
    verified: true,
    avatar: 'K',
    caption: 'Obsessed with these New Balance 574 suede runners from The City Edit runway look. Worth every rupee. #streetwear #minimal',
    image: 'https://reel-ref-try-the-look.vercel.app/assets/model-1-640.webp',
    likesCount: 1420,
    comments: ['Clean silhouette!', 'How is the sizing on these?'],
    productId: 'scraped-34022624',
    isFollowing: true,
  },
  {
    id: 2,
    user: 'vogue_yoksh',
    verified: true,
    avatar: 'Y',
    caption: 'Layering season is here. Charcoal Crew Knit + Raw Light-Blue Denim straight from DRIP Atelier 🔥',
    image: 'https://reel-ref-try-the-look.vercel.app/assets/model-5-640.webp',
    likesCount: 890,
    comments: ['Heavyweight cotton drape is unreal'],
    productId: 'bh-jerem-gr',
    isFollowing: false,
  },
  {
    id: 3,
    user: 'studio.arjun',
    verified: true,
    avatar: 'A',
    caption: 'Earth tones for the weekend rail. Olive Utility Cargo fits true to waist.',
    image: 'https://reel-ref-try-the-look.vercel.app/assets/model-4-640.webp',
    likesCount: 645,
    comments: [],
    productId: 'bh-everlys-ol',
    isFollowing: true,
  },
];

export default function CommunityFeed() {
  const { products } = useProductStore();
  const [posts, setPosts] = useState<FeedPost[]>(INITIAL_FEED);
  const [activeTab, setActiveTab] = useState<'FOR_YOU' | 'FOLLOWING'>('FOR_YOU');
  const [likedIds, setLikedIds] = useState<number[]>([]);
  const [followedUsers, setFollowedUsers] = useState<string[]>(['krishna.styles', 'studio.arjun']);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [commentPostId, setCommentPostId] = useState<number | null>(null);
  const [newComment, setNewComment] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const toggleLike = (id: number) => {
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleFollow = (user: string) => {
    setFollowedUsers((prev) =>
      prev.includes(user) ? prev.filter((u) => u !== user) : [...prev, user]
    );
  };

  const handleShare = (post: FeedPost) => {
    const shareUrl = `${window.location.origin}/product/${post.productId}`;
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    showToast('Look link copied to clipboard!');
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || commentPostId === null) return;
    setPosts((prev) =>
      prev.map((p) =>
        p.id === commentPostId ? { ...p, comments: [...p.comments, newComment.trim()] } : p
      )
    );
    setNewComment('');
  };

  const visiblePosts = useMemo(() => {
    return posts.filter((post) => {
      if (activeTab === 'FOLLOWING' && !followedUsers.includes(post.user)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return post.caption.toLowerCase().includes(q) || post.user.toLowerCase().includes(q);
      }
      return true;
    });
  }, [posts, activeTab, followedUsers, searchQuery]);

  const activeCommentPost = posts.find((p) => p.id === commentPostId) || null;

  return (
    <main className="h-screen bg-black overflow-hidden relative">
      
      {/* Ghost Overlay Header */}
      <header className="absolute top-0 w-full z-40 p-4 pt-[safe-top] pb-6 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between text-white">
        <Link href="/" className="p-2 -ml-2 hover:bg-white/10 rounded-full transition-colors"><ChevronLeft className="w-6 h-6" /></Link>
        <div className="flex space-x-6 text-sm font-bold tracking-widest uppercase">
          <button 
            onClick={() => setActiveTab('FOLLOWING')} 
            className={`transition-colors cursor-pointer ${activeTab === 'FOLLOWING' ? 'text-white' : 'text-white/50'}`}
          >
            Following
          </button>
          <button 
            onClick={() => setActiveTab('FOR_YOU')} 
            className={`relative transition-colors cursor-pointer ${activeTab === 'FOR_YOU' ? 'text-white' : 'text-white/50'}`}
          >
            For You
            {activeTab === 'FOR_YOU' && <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full"></span>}
          </button>
        </div>
        <button
          type="button"
          onClick={() => setSearchOpen(!searchOpen)}
          className="p-2 -mr-2 hover:bg-white/10 rounded-full transition-colors cursor-pointer"
          aria-label="Search feed"
        >
          <Search className="w-5 h-5" />
        </button>
      </header>

      {searchOpen && (
        <div className="absolute top-16 left-4 right-4 z-50 bg-black/90 backdrop-blur-md border border-white/20 rounded-2xl p-2 flex items-center gap-2">
          <Search className="w-4 h-4 text-white/60 ml-2" />
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search creators or styles..."
            className="flex-1 bg-transparent text-white text-xs outline-none px-2 py-1"
          />
          <button type="button" onClick={() => { setSearchOpen(false); setSearchQuery(''); }} className="p-1 text-white/60 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Feed Scroll Container */}
      <div className="h-full w-full overflow-y-scroll snap-y snap-mandatory hide-scrollbar">
        {visiblePosts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-white/60 text-xs font-mono uppercase tracking-widest p-6 text-center">
            <p>No looks found for this filter.</p>
            <button
              type="button"
              onClick={() => { setActiveTab('FOR_YOU'); setSearchQuery(''); }}
              className="mt-4 px-5 py-2 bg-white text-black rounded-full font-bold cursor-pointer"
            >
              Show All Looks
            </button>
          </div>
        ) : visiblePosts.map((post) => {
          const linkedProduct = products.find((p) => p.id === post.productId) || products[0];
          const isLiked = likedIds.includes(post.id);
          const isFollowing = followedUsers.includes(post.user);

          return (
            <div key={post.id} className="w-full h-full snap-start relative bg-drip-navy flex items-center justify-center">
              
              <Image 
                src={post.image} 
                alt={`Style look by ${post.user}`} 
                fill 
                className="object-contain object-center opacity-95" 
                priority 
              />

              <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black via-black/50 to-transparent pointer-events-none"></div>

              {/* Right Action Bar */}
              <div className="absolute right-4 bottom-32 flex flex-col items-center space-y-6 z-30">
                <button
                  type="button"
                  onClick={() => toggleFollow(post.user)}
                  className="relative cursor-pointer hover:scale-105 transition-transform"
                  aria-label={isFollowing ? `Unfollow ${post.user}` : `Follow ${post.user}`}
                >
                  <div className="w-12 h-12 rounded-full border-2 border-white bg-drip-coral flex items-center justify-center text-white font-display text-xl font-bold">
                    {post.avatar}
                  </div>
                  <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full flex items-center justify-center border border-white text-white text-xs ${isFollowing ? 'bg-drip-green' : 'bg-drip-coral'}`}>
                    {isFollowing ? '✓' : '+'}
                  </div>
                </button>

                <button type="button" onClick={() => toggleLike(post.id)} className="flex flex-col items-center text-white group cursor-pointer">
                  <div className={`p-3 backdrop-blur-md rounded-full mb-1 transition-colors ${isLiked ? 'bg-drip-coral/30' : 'bg-black/20 group-hover:bg-drip-coral/20'}`}>
                    <Heart className={`w-7 h-7 ${isLiked ? 'fill-drip-coral text-drip-coral' : ''}`} />
                  </div>
                  <span className="text-xs font-semibold">{post.likesCount + (isLiked ? 1 : 0)}</span>
                </button>

                <button type="button" onClick={() => setCommentPostId(post.id)} className="flex flex-col items-center text-white group cursor-pointer">
                  <div className="p-3 bg-black/20 backdrop-blur-md rounded-full mb-1 group-hover:bg-white/20 transition-colors">
                    <MessageCircle className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-semibold">{post.comments.length}</span>
                </button>

                <button type="button" onClick={() => handleShare(post)} className="flex flex-col items-center text-white group cursor-pointer">
                  <div className="p-3 bg-black/20 backdrop-blur-md rounded-full mb-1 group-hover:bg-white/20 transition-colors">
                    <Share2 className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-semibold">Share</span>
                </button>
              </div>

              {/* Bottom Content Area */}
              <div className="absolute bottom-6 left-4 right-20 z-30 flex flex-col justify-end text-white pb-safe">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="font-bold text-[15px]">@{post.user}</span>
                  {post.verified && <CheckCircle2 className="w-4 h-4 text-drip-coral fill-current" />}
                </div>
                
                <p className="text-sm mb-4 leading-snug font-medium line-clamp-3 w-[90%]">
                  {post.caption}
                </p>

                {/* Real Product Tag To Buy */}
                {linkedProduct && (
                  <Link href={`/product/${linkedProduct.id}`} className="bg-white/10 backdrop-blur-md border border-white/20 p-2.5 rounded-xl flex items-center space-x-3 w-max max-w-full cursor-pointer hover:bg-white/20 transition-colors group">
                    <div className="w-10 h-10 bg-white rounded-md overflow-hidden relative shrink-0">
                      <Image src={linkedProduct.image} alt={linkedProduct.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1 min-w-0 pr-4">
                      <div className="flex items-center text-[10px] text-white/70 font-bold uppercase tracking-widest mb-0.5">
                        Shop Exact Fit • {linkedProduct.price} <SlidersHorizontal className="w-3 h-3 ml-1" />
                      </div>
                      <div className="text-sm font-semibold truncate group-hover:underline">{linkedProduct.name}</div>
                    </div>
                  </Link>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* Comments Drawer */}
      {activeCommentPost && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center" onClick={() => setCommentPostId(null)}>
          <div className="w-full max-w-lg bg-white rounded-t-3xl p-5 max-h-[60vh] flex flex-col text-gray-900" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <span className="text-xs font-black uppercase tracking-widest">Comments ({activeCommentPost.comments.length})</span>
              <button type="button" onClick={() => setCommentPostId(null)} className="p-1 text-gray-400 hover:text-black">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {activeCommentPost.comments.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-6">Be the first to comment on this look.</p>
              ) : (
                activeCommentPost.comments.map((c, idx) => (
                  <div key={idx} className="bg-gray-50 p-3 rounded-xl text-xs font-medium text-gray-800">{c}</div>
                ))
              )}
            </div>
            <form onSubmit={handleAddComment} className="flex items-center gap-2 pt-3 border-t border-gray-100">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a styling comment..."
                className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-black"
              />
              <button type="submit" className="p-2.5 bg-black text-white rounded-xl hover:bg-drip-coral transition-colors cursor-pointer">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-white text-black text-xs font-mono py-2 px-5 rounded-full shadow-2xl flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{toastMsg}</span>
        </div>
      )}
    </main>
  );
}
