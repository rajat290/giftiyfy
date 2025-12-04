'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FileText, Image, BookOpen, Settings } from 'lucide-react';

export default function CMSAdminPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'pages' | 'banners' | 'blog'>('overview');

  const cmsStats = {
    totalPages: 5,
    activeBanners: 3,
    publishedPosts: 12,
    draftPosts: 2
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Content Management</h1>
        <div className="flex space-x-3">
          <Link
            href="/admin/cms/pages/new"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            New Page
          </Link>
          <Link
            href="/admin/cms/banners/new"
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
          >
            New Banner
          </Link>
          <Link
            href="/admin/cms/blog/new"
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
          >
            New Post
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', name: 'Overview', icon: Settings },
            { id: 'pages', name: 'Pages', icon: FileText },
            { id: 'banners', name: 'Banners', icon: Image },
            { id: 'blog', name: 'Blog', icon: BookOpen }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon size={16} className="mr-2" />
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="bg-white rounded-lg shadow border">
        {activeTab === 'overview' && <CMSOverview stats={cmsStats} />}
        {activeTab === 'pages' && <PagesTab />}
        {activeTab === 'banners' && <BannersTab />}
        {activeTab === 'blog' && <BlogTab />}
      </div>
    </div>
  );
}

function CMSOverview({ stats }: { stats: any }) {
  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold mb-4">CMS Overview</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Pages</p>
              <p className="text-2xl font-bold text-blue-900">{stats.totalPages}</p>
            </div>
            <FileText className="text-blue-600" size={24} />
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Active Banners</p>
              <p className="text-2xl font-bold text-green-900">{stats.activeBanners}</p>
            </div>
            <Image className="text-green-600" size={24} />
          </div>
        </div>

        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">Published Posts</p>
              <p className="text-2xl font-bold text-purple-900">{stats.publishedPosts}</p>
            </div>
            <BookOpen className="text-purple-600" size={24} />
          </div>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-600">Draft Posts</p>
              <p className="text-2xl font-bold text-orange-900">{stats.draftPosts}</p>
            </div>
            <FileText className="text-orange-600" size={24} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold mb-3">Quick Actions</h3>
          <div className="space-y-2">
            <Link href="/admin/cms/pages/new" className="block text-blue-600 hover:text-blue-800">
              + Create New Page
            </Link>
            <Link href="/admin/cms/banners/new" className="block text-green-600 hover:text-green-800">
              + Add New Banner
            </Link>
            <Link href="/admin/cms/blog/new" className="block text-purple-600 hover:text-purple-800">
              + Write Blog Post
            </Link>
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold mb-3">Recent Activity</h3>
          <div className="text-sm text-gray-600 space-y-1">
            <p>• Updated About page - 2 hours ago</p>
            <p>• Published new blog post - 1 day ago</p>
            <p>• Added hero banner - 2 days ago</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function PagesTab() {
  const [pages, setPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock data - in real app, fetch from API
  useState(() => {
    setPages([
      { _id: '1', title: 'About Us', slug: 'about', isActive: true, isFooterLink: true, updatedAt: new Date() },
      { _id: '2', title: 'Contact', slug: 'contact', isActive: true, isFooterLink: true, updatedAt: new Date() },
      { _id: '3', title: 'Terms of Service', slug: 'terms', isActive: true, isFooterLink: false, updatedAt: new Date() }
    ]);
    setLoading(false);
  });

  if (loading) {
    return <div className="p-6">Loading pages...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Manage Pages</h2>
        <Link
          href="/admin/cms/pages/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Add New Page
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Title
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Slug
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Footer Link
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Last Updated
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {pages.map((page) => (
              <tr key={page._id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{page.title}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">/{page.slug}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      page.isActive
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {page.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      page.isFooterLink
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {page.isFooterLink ? 'Yes' : 'No'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(page.updatedAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <Link
                    href={`/admin/cms/pages/${page._id}`}
                    className="text-blue-600 hover:text-blue-900 mr-3"
                  >
                    Edit
                  </Link>
                  <button className="text-red-600 hover:text-red-900">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function BannersTab() {
  const [banners, setBanners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useState(() => {
    setBanners([
      { 
        _id: '1', 
        title: 'Summer Sale', 
        position: 'hero', 
        isActive: true, 
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      },
      { 
        _id: '2', 
        title: 'New Arrivals', 
        position: 'featured', 
        isActive: true, 
        startDate: new Date(),
        endDate: null 
      }
    ]);
    setLoading(false);
  });

  if (loading) {
    return <div className="p-6">Loading banners...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Manage Banners</h2>
        <Link
          href="/admin/cms/banners/new"
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
        >
          Add New Banner
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {banners.map((banner) => (
          <div key={banner._id} className="border border-gray-200 rounded-lg p-4">
            <div className="bg-gray-100 h-32 rounded mb-3 flex items-center justify-center">
              <Image className="text-gray-400" size={32} />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">{banner.title}</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <div>Position: <span className="capitalize">{banner.position}</span></div>
              <div>Status: 
                <span className={`ml-1 ${banner.isActive ? 'text-green-600' : 'text-red-600'}`}>
                  {banner.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div>Ends: {banner.endDate ? new Date(banner.endDate).toLocaleDateString() : 'Never'}</div>
            </div>
            <div className="flex space-x-2 mt-3">
              <Link
                href={`/admin/cms/banners/${banner._id}`}
                className="text-blue-600 text-sm hover:text-blue-800"
              >
                Edit
              </Link>
              <button className="text-red-600 text-sm hover:text-red-800">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BlogTab() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useState(() => {
    setPosts([
      { 
        _id: '1', 
        title: '10 Best Gift Ideas for Birthday', 
        isPublished: true, 
        publishedAt: new Date(),
        views: 150,
        categories: ['Gift Ideas', 'Birthday']
      },
      { 
        _id: '2', 
        title: 'How to Choose Perfect Anniversary Gift', 
        isPublished: false, 
        publishedAt: null,
        views: 0,
        categories: ['Gift Guide', 'Anniversary']
      }
    ]);
    setLoading(false);
  });

  if (loading) {
    return <div className="p-6">Loading blog posts...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Manage Blog Posts</h2>
        <Link
          href="/admin/cms/blog/new"
          className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
        >
          Write New Post
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Title
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Categories
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Views
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Published
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {posts.map((post) => (
              <tr key={post._id}>
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-gray-900">{post.title}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900">
                    {post.categories.map((cat: string) => (
                      <span key={cat} className="inline-block bg-gray-100 rounded-full px-2 py-1 text-xs mr-1">
                        {cat}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      post.isPublished
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {post.isPublished ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {post.views}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <Link
                    href={`/admin/cms/blog/${post._id}`}
                    className="text-blue-600 hover:text-blue-900 mr-3"
                  >
                    Edit
                  </Link>
                  <button className="text-red-600 hover:text-red-900">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}