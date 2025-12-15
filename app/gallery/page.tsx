'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Sidebar from '@/components/ui/Sidebar';
import Header from '@/components/ui/Header';
import { useSidebar } from '@/lib/sidebar-context';
import { createClient } from '@/lib/supabase/client';

interface Character {
  id: string;
  name: string;
  description: string;
  image_url: string;
  is_in_library: boolean;
  is_public: boolean;
  created_at: string;
}

interface Environment {
  id: string;
  name: string;
  description: string;
  image_url: string;
  is_in_library: boolean;
  is_public: boolean;
  created_at: string;
}

type AssetType = 'characters' | 'environments';
type FilterType = 'all' | 'library' | 'public';

export default function GalleryPage() {
  const router = useRouter();
  const { isMinimized } = useSidebar();
  
  const [assetType, setAssetType] = useState<AssetType>('characters');
  const [filter, setFilter] = useState<FilterType>('all');
  const [characters, setCharacters] = useState<Character[]>([]);
  const [environments, setEnvironments] = useState<Environment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAsset, setSelectedAsset] = useState<Character | Environment | null>(null);

  const fetchAllAssets = async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      router.push('/auth/login');
      return;
    }

    const [charsResult, envsResult] = await Promise.all([
      supabase.from('characters').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('environments').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
    ]);

    setCharacters(charsResult.data || []);
    setEnvironments(envsResult.data || []);
    setLoading(false);
  };

  useEffect(() => {
    const loadAssets = async () => {
      await fetchAllAssets();
    };
    loadAssets();
  }, []);


  const getFilteredAssets = () => {
    const assets = assetType === 'characters' ? characters : environments;
    
    let filtered = assets.filter(asset => {
      if (filter === 'library') return asset.is_in_library;
      if (filter === 'public') return asset.is_public;
      return true;
    });

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(asset => 
        asset.name.toLowerCase().includes(query) ||
        (asset.description && asset.description.toLowerCase().includes(query))
      );
    }

    return filtered;
  };

  const toggleLibrary = async (assetId: string, currentValue: boolean) => {
    const supabase = createClient();
    const table = assetType === 'characters' ? 'characters' : 'environments';
    
    const { error } = await supabase
      .from(table)
      .update({ is_in_library: !currentValue })
      .eq('id', assetId);

    if (error) {
      alert('Failed to update library status');
    } else {
      if (selectedAsset && selectedAsset.id === assetId) {
        setSelectedAsset({ ...selectedAsset, is_in_library: !currentValue });
      }
      fetchAllAssets();
    }
  };

  const togglePublic = async (assetId: string, currentValue: boolean) => {
    const supabase = createClient();
    const table = assetType === 'characters' ? 'characters' : 'environments';
    
    const { error } = await supabase
      .from(table)
      .update({ is_public: !currentValue })
      .eq('id', assetId);

    if (error) {
      alert('Failed to update public status');
    } else {
      if (selectedAsset && selectedAsset.id === assetId) {
        setSelectedAsset({ ...selectedAsset, is_public: !currentValue });
      }
      fetchAllAssets();
    }
  };

  const deleteAsset = async (assetId: string) => {
    if (!confirm('Are you sure you want to delete this asset? This action cannot be undone.')) {
      return;
    }

    const supabase = createClient();
    const table = assetType === 'characters' ? 'characters' : 'environments';
    
    const { error } = await supabase
      .from(table)
      .delete()
      .eq('id', assetId);

    if (error) {
      alert('Failed to delete asset');
    } else {
      setSelectedAsset(null);
      fetchAllAssets();
    }
  };

  const filteredAssets = getFilteredAssets();

  if (loading) {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar currentPath="/gallery" />
        <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
          <Header title="Gallery" subtitle="Loading..." />
          <div className="flex items-center justify-center h-[calc(100vh-80px)]">
            <svg className="animate-spin h-12 w-12 text-accent-magenta" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath="/gallery" />
      
      <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
        <Header 
          title="Gallery" 
          subtitle="Your creative assets library" 
        />

        <div className="px-6 lg:px-8 pb-6 lg:pb-8 pt-6 space-y-6">
          {/* Asset Type Tabs */}
          <div className="flex gap-4 border-b-2 border-foreground/10">
            <button
              onClick={() => setAssetType('characters')}
              className={`px-6 py-4 font-bold uppercase text-xs tracking-wider transition-all ${
                assetType === 'characters'
                  ? 'text-accent-magenta border-b-2 border-accent-magenta -mb-0.5'
                  : 'text-foreground/60 hover:text-foreground'
              }`}
            >
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Characters ({characters.length})
              </div>
            </button>
            
            <button
              onClick={() => setAssetType('environments')}
              className={`px-6 py-4 font-bold uppercase text-xs tracking-wider transition-all ${
                assetType === 'environments'
                  ? 'text-accent-cyan border-b-2 border-accent-cyan -mb-0.5'
                  : 'text-foreground/60 hover:text-foreground'
              }`}
            >
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Environments ({environments.length})
              </div>
            </button>
          </div>

          {/* Filters and Search */}
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            {/* Filters */}
            <div className="flex gap-3 flex-wrap">
              {(['all', 'library', 'public'] as FilterType[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-6 py-3 font-bold uppercase text-xs tracking-wider transition-all border-2 ${
                    filter === f
                      ? assetType === 'characters' 
                        ? 'bg-accent-magenta text-background border-accent-magenta'
                        : 'bg-accent-cyan text-background border-accent-cyan'
                      : 'bg-foreground/5 text-foreground border-foreground/10 hover:border-foreground/30'
                  }`}
                >
                  {f === 'all' ? 'All Assets' : f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative w-full md:w-64">
              <input
                type="text"
                placeholder={`Search ${assetType}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 pl-10 bg-foreground/5 border-2 border-foreground/10 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta transition-all"
              />
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          {/* Assets Grid */}
          {filteredAssets.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filteredAssets.map((asset) => (
                <div
                  key={asset.id}
                  onClick={() => setSelectedAsset(asset)}
                  className="border-2 border-foreground/10 hover:border-accent-magenta/50 transition-all cursor-pointer group"
                >
                  <div className="aspect-square bg-foreground/5 overflow-hidden relative">
                    <Image
                      src={asset.image_url}
                      alt={asset.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  
                  <div className="p-3 space-y-2">
                    <h3 className="font-bold text-foreground group-hover:text-accent-magenta transition-colors line-clamp-1">
                      {asset.name}
                    </h3>
                    
                    <div className="flex gap-1">
                      {asset.is_in_library && (
                        <span className="px-2 py-0.5 bg-accent-magenta/10 text-accent-magenta text-xs font-semibold">
                          Library
                        </span>
                      )}
                      {asset.is_public && (
                        <span className="px-2 py-0.5 bg-green-500/10 text-green-500 text-xs font-semibold">
                          Public
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 border-2 border-dashed border-foreground/10">
              <div className="w-20 h-20 bg-foreground/5 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-foreground/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {assetType === 'characters' ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  )}
                </svg>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">
                {searchQuery ? `No ${assetType} found` : `No ${assetType} yet`}
              </h3>
              <p className="text-foreground/60 mb-6">
                {searchQuery 
                  ? 'Try adjusting your search or filters' 
                  : `Create ${assetType} in your projects to see them here`}
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Asset Detail Modal */}
      {selectedAsset && (
        <div 
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedAsset(null)}
        >
          <div 
            className="bg-background border-2 border-foreground/20 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-black text-foreground mb-2">{selectedAsset.name}</h2>
                  <div className="flex gap-2">
                    {selectedAsset.is_in_library && (
                      <span className="px-3 py-1 bg-accent-magenta/10 text-accent-magenta text-sm font-semibold">
                        In Library
                      </span>
                    )}
                    {selectedAsset.is_public && (
                      <span className="px-3 py-1 bg-green-500/10 text-green-500 text-sm font-semibold">
                        Public
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedAsset(null)}
                  className="p-2 hover:bg-foreground/5 transition-colors"
                >
                  <svg className="w-6 h-6 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Image */}
              <div className="aspect-square bg-foreground/5 overflow-hidden relative">
                <Image
                  src={selectedAsset.image_url}
                  alt={selectedAsset.name}
                  fill
                  className="object-contain"
                />
              </div>

              {/* Description */}
              {selectedAsset.description && (
                <div>
                  <h3 className="font-bold text-foreground mb-2">Description</h3>
                  <p className="text-foreground/80">{selectedAsset.description}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-3 pt-4 border-t-2 border-foreground/10">
                <button
                  onClick={() => toggleLibrary(selectedAsset.id, selectedAsset.is_in_library)}
                  className={`px-4 py-2 font-bold transition-colors ${
                    selectedAsset.is_in_library
                      ? 'bg-accent-magenta/10 text-accent-magenta hover:bg-accent-magenta/20'
                      : 'bg-foreground/5 text-foreground hover:bg-foreground/10'
                  }`}
                >
                  {selectedAsset.is_in_library ? 'Remove from Library' : 'Add to Library'}
                </button>
                
                <button
                  onClick={() => togglePublic(selectedAsset.id, selectedAsset.is_public)}
                  className={`px-4 py-2 font-bold transition-colors ${
                    selectedAsset.is_public
                      ? 'bg-green-500/10 text-green-500 hover:bg-green-500/20'
                      : 'bg-foreground/5 text-foreground hover:bg-foreground/10'
                  }`}
                >
                  {selectedAsset.is_public ? 'Make Private' : 'Make Public'}
                </button>
                
                <button
                  onClick={() => deleteAsset(selectedAsset.id)}
                  className="px-4 py-2 bg-red-500/10 text-red-500 font-bold hover:bg-red-500/20 transition-colors"
                >
                  Delete
                </button>
              </div>

              <div className="text-xs text-foreground/40 pt-2 border-t border-foreground/10">
                Created {new Date(selectedAsset.created_at).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
