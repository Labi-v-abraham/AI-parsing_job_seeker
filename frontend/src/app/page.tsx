'use client';

import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 text-center">
      <h1 className="mb-6 text-5xl font-extrabold tracking-tight text-gray-900 sm:text-6xl">
        ResumeAI
      </h1>
      <p className="mb-10 max-w-2xl text-lg text-gray-600">
        The ultimate AI-powered resume parser and ATS analyzer. 
        Upload your resume, extract key details, and optimize your profile for your dream job.
      </p>
      
      <div className="flex flex-col space-y-4 sm:flex-row sm:space-x-4 sm:space-y-0">
        <Link
          href="/login"
          className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-8 py-3 text-base font-medium text-white hover:bg-indigo-700 md:py-4 md:px-10 md:text-lg"
        >
          Sign In
        </Link>
        <Link
          href="/register"
          className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-8 py-3 text-base font-medium text-indigo-600 hover:bg-gray-50 md:py-4 md:px-10 md:text-lg"
        >
          Create Account
        </Link>
      </div>
      
      <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
        <div className="rounded-lg bg-white p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">AI Extraction</h3>
          <p className="mt-2 text-gray-600">Automatically extract skills, experience, and education using spaCy.</p>
        </div>
        <div className="rounded-lg bg-white p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">ATS Scoring</h3>
          <p className="mt-2 text-gray-600">See how well your resume matches specific job descriptions.</p>
        </div>
        <div className="rounded-lg bg-white p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">Secure Storage</h3>
          <p className="mt-2 text-gray-600">Your data is stored securely in your private MinIO instance.</p>
        </div>
      </div>
    </div>
  );
}
