"use client"
import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save, X, Search, StickyNote, LogOut, Mail, Lock, User, Eye, EyeOff, User2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { LightPillar } from '@/components/LightPillar';

const Signup = () => {
    const [currentUser, setCurrentUser] = useState(null);
    const [authMode, setAuthMode] = useState('login'); // 'login' or 'signup'
    const [authForm, setAuthForm] = useState({ email: '', password: '', name: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [authError, setAuthError] = useState('');

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const session = await window.storage.get('session');
            if (session) {
                const userData = JSON.parse(session.value);
                setCurrentUser(userData);
            }
        } catch (error) {
            console.error('Session check error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSignup = async (e) => {
        e.preventDefault();
        setAuthError('');

        if (!authForm.name || !authForm.email || !authForm.password) {
            setAuthError('All fields are required');
            return;
        }

        if (authForm.password.length < 6) {
            setAuthError('Password must be at least 6 characters');
            return;
        }

        try {
            const userKey = `user:${authForm.email}`;
            const existingUser = await window.storage.get(userKey);

            if (existingUser) {
                setAuthError('User already exists');
                return;
            }

            const newUser = {
                name: authForm.name,
                email: authForm.email,
                password: authForm.password,
                createdAt: Date.now()
            };

            await window.storage.set(userKey, JSON.stringify(newUser));
            await window.storage.set('session', JSON.stringify({ email: newUser.email, name: newUser.name }));

            setCurrentUser({ email: newUser.email, name: newUser.name });
            setAuthForm({ email: '', password: '', name: '' });
        } catch (error) {
            setAuthError('Signup failed. Please try again.');
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setAuthError('');

        if (!authForm.email || !authForm.password) {
            setAuthError('All fields are required');
            return;
        }

        try {
            const userKey = `user:${authForm.email}`;
            const userData = await window.storage.get(userKey);

            if (!userData) {
                setAuthError('User not found');
                return;
            }

            const user = JSON.parse(userData.value);

            if (user.password !== authForm.password) {
                setAuthError('Invalid password');
                return;
            }

            await window.storage.set('session', JSON.stringify({ email: user.email, name: user.name }));
            setCurrentUser({ email: user.email, name: user.name });
            setAuthForm({ email: '', password: '', name: '' });
        } catch (error) {
            setAuthError('Login failed. Please try again.');
        }
    };

    const handleLogout = async () => {
        try {
            await window.storage.delete('session');
            setCurrentUser(null);
            setNotes([]);
            setAuthForm({ email: '', password: '', name: '' });
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    return (
        <>
            <div className="min-h-screen flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className=""
                >
                    <div className="bg-white/10 backdrop-blur-xl border border-purple-300/30 rounded-4xl m-auto p-8 shadow-2xl">
                        {/* Logo/Header */}
                        <div className="text-center mb-8">
                            <div className="bg-purple-500 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <User2 className="w-8 h-8 text-white" />
                            </div>
                            <h1 className="text-3xl font-bold text-white mb-2">
                                {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
                            </h1>
                            <p className="text-purple-200">
                                {authMode === 'login' ? 'Sign in to access your notes' : 'Sign up to get started'}
                            </p>
                        </div>

                        {/* Auth Form */}
                        <form onSubmit={authMode === 'login' ? handleLogin : handleSignup}>
                            <AnimatePresence mode="wait">
                                {authMode === 'signup' && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="mb-4"
                                    >
                                        <label className="text-purple-200 text-sm font-semibold mb-2 block">Name</label>
                                        <div className="relative">
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-300" />
                                            <input
                                                type="text"
                                                value={authForm.name}
                                                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                                                placeholder="Enter your name"
                                                className="w-full bg-white/10 border border-purple-300/30 rounded-xl pl-12 pr-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            />
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div className="mb-4">
                                <label className="text-purple-200 text-sm font-semibold mb-2 block">Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-300" />
                                    <input
                                        type="email"
                                        value={authForm.email}
                                        onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                                        placeholder="Enter your email"
                                        className="w-full bg-white/10 border border-purple-300/30 rounded-xl pl-12 pr-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                </div>
                            </div>

                            <div className="mb-6">
                                <label className="text-purple-200 text-sm font-semibold mb-2 block">Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-300" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={authForm.password}
                                        onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                                        placeholder="Enter your password"
                                        className="w-full bg-white/10 border border-purple-300/30 rounded-xl pl-12 pr-12 py-3 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-purple-300 hover:text-purple-100"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            {authError && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="bg-red-500/20 border border-red-500/50 rounded-xl p-3 mb-4"
                                >
                                    <p className="text-red-200 text-sm">{authError}</p>
                                </motion.div>
                            )}

                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                className="w-full bg-purple-500 hover:bg-purple-600 text-white py-3 rounded-xl font-semibold shadow-lg mb-4"
                            >
                                {authMode === 'login' ? 'Sign In' : 'Sign Up'}
                            </motion.button>

                            <div className="text-center">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setAuthMode(authMode === 'login' ? 'signup' : 'login');
                                        setAuthError('');
                                        setAuthForm({ email: '', password: '', name: '' });
                                    }}
                                    className="text-purple-200 hover:text-white text-sm"
                                >
                                    {authMode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                                    <span className="font-semibold underline">
                                        {authMode === 'login' ? 'Sign Up' : 'Sign In'}
                                    </span>
                                </button>
                            </div>
                        </form>
                    </div>
                </motion.div>
            </div>

        </>
    )
}

export default Signup

