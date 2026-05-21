"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  defaultProfilePreferences,
  loadProfilePreferences,
  saveProfilePreferences,
} from "@/lib/profilePreferences";
import {
  Bell,
  Lock,
  Globe,
  LogOut,
  HelpCircle,
  Check,
  Shield
} from "lucide-react";

export default function SettingsPage() {
  const router = useRouter();
  const [profile, setProfile] = useState(() => loadProfilePreferences());
  const [isSaved, setIsSaved] = useState(false);

  const handleLogout = () => {
    window.localStorage.removeItem("ecogrid_auth");
    router.push("/login");
  };

  const updateProfileField = (field: keyof typeof profile, value: string) => {
    setProfile((currentProfile) => ({
      ...currentProfile,
      [field]: value,
    }));
    setIsSaved(false);
  };

  const handleSaveProfile = () => {
    const cleanedProfile = {
      fullName: profile.fullName.trim() || defaultProfilePreferences.fullName,
      email: profile.email.trim() || defaultProfilePreferences.email,
      community: profile.community.trim() || defaultProfilePreferences.community,
    };

    setProfile(cleanedProfile);
    saveProfilePreferences(cleanedProfile);
    setIsSaved(true);
  };

  return (
    <div className="page-shell space-y-6">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title text-slate-950 dark:text-white">Settings & Preferences</h1>
          <p className="page-subtitle text-slate-700 dark:text-slate-300">Customize your EcoGrid Nexus experience</p>
        </div>
        <Badge className="neo-badge bg-[#ffe500] text-black border-2 border-black dark:border-white font-black">
          System Control
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Settings */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Settings */}
          <Card className="neo-card bg-white dark:bg-slate-900 border-3 border-black dark:border-white shadow-[4px_4px_0px_0px_#000000] dark:shadow-[4px_4px_0px_0px_#ffffff]">
            <CardHeader>
              <CardTitle className="text-slate-950 dark:text-white uppercase font-black tracking-tight">Profile Settings</CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-450 font-semibold">
                Manage your account and personal credentials
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-slate-950 dark:text-white font-extrabold uppercase text-xs tracking-wider">Full Name</Label>
                <input
                  type="text"
                  value={profile.fullName}
                  onChange={(event) => updateProfileField("fullName", event.target.value)}
                  className="w-full mt-1.5 neo-input bg-white dark:bg-slate-900 border-2 border-black dark:border-white text-slate-950 dark:text-white font-bold"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-slate-950 dark:text-white font-extrabold uppercase text-xs tracking-wider">Email Address</Label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(event) => updateProfileField("email", event.target.value)}
                  className="w-full mt-1.5 neo-input bg-white dark:bg-slate-900 border-2 border-black dark:border-white text-slate-950 dark:text-white font-bold"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-slate-950 dark:text-white font-extrabold uppercase text-xs tracking-wider">Community</Label>
                <input
                  type="text"
                  value={profile.community}
                  onChange={(event) => updateProfileField("community", event.target.value)}
                  className="w-full mt-1.5 neo-input bg-white dark:bg-slate-900 border-2 border-black dark:border-white text-slate-950 dark:text-white font-bold"
                />
              </div>
              <div className="flex items-center gap-3 pt-2">
                <Button onClick={handleSaveProfile} className="neo-btn bg-[#ffe500] hover:bg-[#ffe500]/90 text-black border-black font-extrabold">
                  Save Changes
                </Button>
                {isSaved ? (
                  <span className="flex items-center text-sm text-emerald-600 dark:text-emerald-400 font-extrabold animate-pulse">
                    <Check className="mr-1 h-4 w-4 stroke-[3px]" />
                    Saved Successfully
                  </span>
                ) : null}
              </div>
            </CardContent>
          </Card>

          {/* Notification Preferences */}
          <Card className="neo-card bg-white dark:bg-slate-900 border-3 border-black dark:border-white shadow-[4px_4px_0px_0px_#000000] dark:shadow-[4px_4px_0px_0px_#ffffff]">
            <CardHeader>
              <CardTitle className="text-slate-950 dark:text-white uppercase font-black tracking-tight flex items-center gap-2">
                <Bell className="h-5 w-5 text-[#ff5e8c]" />
                Notifications
              </CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-400 font-semibold">
                Control how you receive alerts and updates
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border-2 border-black dark:border-slate-800">
                <div>
                  <Label className="text-slate-950 dark:text-white font-extrabold uppercase text-xs tracking-wider">Climate Alerts</Label>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">Disaster and risk predictions</p>
                </div>
                <Switch defaultChecked className="data-[state=checked]:bg-emerald-500" />
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border-2 border-black dark:border-slate-800">
                <div>
                  <Label className="text-slate-950 dark:text-white font-extrabold uppercase text-xs tracking-wider">Achievement Notifications</Label>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">Milestones and badges</p>
                </div>
                <Switch defaultChecked className="data-[state=checked]:bg-emerald-500" />
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border-2 border-black dark:border-slate-800">
                <div>
                  <Label className="text-slate-950 dark:text-white font-extrabold uppercase text-xs tracking-wider">Community Activity</Label>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">Updates from your community</p>
                </div>
                <Switch defaultChecked className="data-[state=checked]:bg-emerald-500" />
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border-2 border-black dark:border-slate-800">
                <div>
                  <Label className="text-slate-950 dark:text-white font-extrabold uppercase text-xs tracking-wider">Weekly Reports</Label>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">Sustainability digest</p>
                </div>
                <Switch className="data-[state=checked]:bg-emerald-500" />
              </div>
            </CardContent>
          </Card>

          {/* Privacy & Security */}
          <Card className="neo-card bg-white dark:bg-slate-900 border-3 border-black dark:border-white shadow-[4px_4px_0px_0px_#000000] dark:shadow-[4px_4px_0px_0px_#ffffff]">
            <CardHeader>
              <CardTitle className="text-slate-950 dark:text-white uppercase font-black tracking-tight flex items-center gap-2">
                <Lock className="h-5 w-5 text-indigo-500" />
                Privacy & Security
              </CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-400 font-semibold">
                Protect your data and account
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full neo-btn bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-950 dark:text-white border-2 border-black dark:border-white justify-start py-5 font-extrabold">
                <Lock className="h-4 w-4 mr-2" />
                Change Password
              </Button>
              <Button variant="outline" className="w-full neo-btn bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-950 dark:text-white border-2 border-black dark:border-white justify-start py-5 font-extrabold">
                <Globe className="h-4 w-4 mr-2" />
                Privacy Policy
              </Button>
              <Button variant="outline" className="w-full neo-btn bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-950 dark:text-white border-2 border-black dark:border-white justify-start py-5 font-extrabold">
                <Shield className="h-4 w-4 mr-2" />
                Data Export
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Display Preferences */}
          <Card className="neo-card bg-white dark:bg-slate-900 border-3 border-black dark:border-white shadow-[4px_4px_0px_0px_#000000] dark:shadow-[4px_4px_0px_0px_#ffffff]">
            <CardHeader>
              <CardTitle className="text-slate-950 dark:text-white uppercase font-black tracking-tight">Display Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-slate-950 dark:text-white font-extrabold uppercase text-xs tracking-wider">Theme Mode</Label>
                <select className="w-full neo-input bg-white dark:bg-slate-900 border-2 border-black dark:border-white text-slate-950 dark:text-white font-bold cursor-pointer">
                  <option>Dark Mode</option>
                  <option>Light Mode</option>
                  <option>Auto (System)</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-slate-950 dark:text-white font-extrabold uppercase text-xs tracking-wider">Language</Label>
                <select className="w-full neo-input bg-white dark:bg-slate-900 border-2 border-black dark:border-white text-slate-950 dark:text-white font-bold cursor-pointer">
                  <option>English</option>
                  <option>Bengali</option>
                  <option>Hindi</option>
                  <option>Spanish</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* System Status */}
          <Card className="neo-card bg-white dark:bg-slate-900 border-3 border-black dark:border-white shadow-[4px_4px_0px_0px_#000000] dark:shadow-[4px_4px_0px_0px_#ffffff]">
            <CardHeader>
              <CardTitle className="text-slate-950 dark:text-white uppercase font-black tracking-tight">System Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3.5 text-xs font-bold">
              <div className="flex justify-between items-center pb-2 border-b border-dashed border-slate-200 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400">Main API Node</span>
                <Badge className="neo-badge bg-emerald-500/20 text-emerald-800 dark:text-emerald-400 border-emerald-500/30">Online</Badge>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-dashed border-slate-200 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-400">Local Telemetry</span>
                <Badge className="neo-badge bg-emerald-500/20 text-emerald-800 dark:text-emerald-400 border-emerald-500/30">Synced</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-600 dark:text-slate-400">Database Cluster</span>
                <Badge className="neo-badge bg-emerald-500/20 text-emerald-800 dark:text-emerald-400 border-emerald-500/30">Active</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Help & Support */}
          <Button variant="outline" className="w-full neo-btn bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-950 dark:text-white border-2 border-black dark:border-white justify-start py-5 font-extrabold">
            <HelpCircle className="h-4 w-4 mr-2 text-sky-500" />
            Help & Support
          </Button>

          {/* Logout */}
          <Button
            variant="destructive"
            className="w-full neo-btn bg-rose-500 hover:bg-rose-600 text-white border-2 border-black justify-start py-5 font-extrabold"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out Session
          </Button>
        </div>
      </div>
    </div>
  );
}
