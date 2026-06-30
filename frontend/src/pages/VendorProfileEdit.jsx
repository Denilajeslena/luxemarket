import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { User, Image, FileText, Camera } from 'lucide-react';

const VendorProfileEdit = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // We can fetch the profile by getting the user's ID, or using a specialized endpoint.
    // Since /api/vendor/profile/:id is public, we need the user's ID. 
    // Wait, let's just make a private endpoint to fetch my profile, or use user._id.
    // Since we didn't make a private GET /api/vendor/profile, we can just use the public one if we know our ID.
    // We can fetch our application and use the same fields to start.
    const fetchMyProfile = async () => {
      try {
        const { data: appData } = await axios.get('/vendor/my-application');
        const { data } = await axios.get(`/vendor/profile/${appData.userId}`);
        setProfile(data.profile);
      } catch (error) {
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchMyProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile({ ...profile, [name]: value });
  };

  const handleSocialChange = (e) => {
    const { name, value } = e.target;
    setProfile({ ...profile, socialLinks: { ...profile.socialLinks, [name]: value } });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.put('/vendor/profile', profile);
      toast.success('Profile updated successfully');
      navigate('/vendor-dashboard');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center py-20 animate-pulse text-xl">Loading your profile editor...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-3xl font-poppins font-bold text-text-dark mb-2">Edit Brand Profile</h1>
      <p className="text-gray-500 mb-8">Customize how your store appears to customers.</p>

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Images */}
        <div className="bg-white p-8 rounded-lg border border-gray-200 shadow-sm">
          <h2 className="text-lg font-poppins font-semibold mb-6 flex items-center gap-2">
            <Image className="w-5 h-5 text-accent" /> Brand Imagery
          </h2>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-text-dark mb-1">Cover Image URL</label>
              <input 
                type="text" 
                name="coverImage"
                value={profile?.coverImage || ''}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded p-2 focus:ring-primary focus:border-primary"
                placeholder="https://..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-dark mb-1">Store Logo URL</label>
              <input 
                type="text" 
                name="storeLogo"
                value={profile?.storeLogo || ''}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded p-2 focus:ring-primary focus:border-primary"
                placeholder="https://..."
              />
            </div>
          </div>
        </div>

        {/* Story */}
        <div className="bg-white p-8 rounded-lg border border-gray-200 shadow-sm">
          <h2 className="text-lg font-poppins font-semibold mb-6 flex items-center gap-2">
            <FileText className="w-5 h-5 text-accent" /> Brand Story
          </h2>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-text-dark mb-1">Business Name</label>
              <input 
                type="text" 
                name="businessName"
                value={profile?.businessName || ''}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded p-2 focus:ring-primary focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-dark mb-1">About Us (Short Intro)</label>
              <textarea 
                name="aboutUs"
                rows="3"
                value={profile?.aboutUs || ''}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded p-2 focus:ring-primary focus:border-primary"
              ></textarea>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-dark mb-1">Our Story (Full Background)</label>
              <textarea 
                name="ourStory"
                rows="6"
                value={profile?.ourStory || ''}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded p-2 focus:ring-primary focus:border-primary"
              ></textarea>
            </div>
          </div>
        </div>

        {/* Socials */}
        <div className="bg-white p-8 rounded-lg border border-gray-200 shadow-sm">
          <h2 className="text-lg font-poppins font-semibold mb-6 flex items-center gap-2">
            <User className="w-5 h-5 text-accent" /> Social Links
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-text-dark mb-1">Instagram URL</label>
              <input 
                type="text" 
                name="instagram"
                value={profile?.socialLinks?.instagram || ''}
                onChange={handleSocialChange}
                className="w-full border border-gray-300 rounded p-2 focus:ring-primary focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-dark mb-1">Website URL</label>
              <input 
                type="text" 
                name="website"
                value={profile?.socialLinks?.website || ''}
                onChange={handleSocialChange}
                className="w-full border border-gray-300 rounded p-2 focus:ring-primary focus:border-primary"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => navigate('/vendor-dashboard')}
            className="px-6 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2 bg-primary hover:bg-primary-900 text-white rounded font-medium disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>

      </form>
    </div>
  );
};

export default VendorProfileEdit;
