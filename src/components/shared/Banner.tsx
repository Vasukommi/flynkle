'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { AlertTriangle, X } from 'lucide-react';

interface BannerProps {
    title: string;
    description: string;
    actionText: string;
    onActionClick: () => void;
}

export function Banner({ title, description, actionText, onActionClick }: BannerProps) {
    const [isVisible, setIsVisible] = useState(true);

    if (!isVisible) {
        return null;
    }

    return (
        <div className="w-full bg-primary/10 border border-primary/20 text-primary p-4 rounded-lg flex items-center justify-between">
            <div className="flex items-center">
                <AlertTriangle className="h-6 w-6 mr-4" />
                <div>
                    <p className="font-bold">{title}</p>
                    <p className="text-sm">{description}</p>
                </div>
            </div>
            <div className="flex items-center gap-4">
                <Button onClick={onActionClick} size="sm">
                    {actionText}
                </Button>
                <Button onClick={() => setIsVisible(false)} variant="ghost" size="icon" className="h-8 w-8">
                    <X className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}
