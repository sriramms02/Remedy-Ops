import { ShieldCheck, Wrench } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative">
        <ShieldCheck className="w-8 h-8 text-primary" />
        <Wrench className="w-4 h-4 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary-foreground" />
      </div>
      <h1 className="text-xl font-bold tracking-tighter text-foreground">RemedyOps</h1>
    </div>
  );
}
