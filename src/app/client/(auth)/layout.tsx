import React from 'react';
import { Beaker } from 'lucide-react'; // Using a placeholder icon for the logo

// This new layout creates a two-column view for authentication pages on larger screens.
// We've added a diagonal clip-path to the branding column for a modern look.
export default function ClientAuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        // We use a relative container to position the two columns
        <main className="min-h-screen w-full relative lg:grid lg:grid-cols-2">
            {/* Left Column: Branding and Welcome Message */}
            <div className="hidden lg:flex flex-col items-center justify-center bg-gray-900 text-white p-12 relative">
                {/* This is the magic! The clip-path creates the diagonal line. */}
                {/* We use an absolute pseudo-element to create the shape without affecting the content. */}
                <div
                    className="absolute inset-0 bg-gray-900"
                    style={{ clipPath: 'polygon(0 0, 100% 0, 90% 100%, 0% 100%)' }}
                />
                <div className="max-w-md text-center z-10">
                    <Beaker className="mx-auto h-12 w-12 mb-4" />
                    <h1 className="text-4xl font-bold">Flynkle AI</h1>
                    <p className="mt-4 text-lg text-gray-300">
                        The Global Standard for AI Evaluation.
                    </p>
                    <p className="mt-8 text-sm text-gray-400 border-t border-gray-700 pt-8">
                        &quot;This platform transformed how we validate our models, giving us the confidence to deploy faster.&quot;
                        <br />
                        <span className="font-semibold mt-2 block">- CEO, Acme Innovations</span>
                    </p>
                </div>
            </div>

            {/* Right Column: Form Content (Login, Register, etc.) */}
            <div className="flex items-center justify-center p-4 bg-gray-100 dark:bg-gray-950">
                {children}
            </div>
        </main>
    );
}
