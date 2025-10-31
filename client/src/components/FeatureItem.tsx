import { LucideIcon } from "lucide-react";

interface FeatureItemProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

export function FeatureItem({ icon: Icon, title, description }: FeatureItemProps) {
  return (
    <div className="bg-white/4 border border-white/10 rounded-xl p-4 flex gap-3 items-start hover-elevate transition-all">
      <div className="p-2 rounded-lg bg-gradient-to-br from-[#00FFA3]/20 to-[#00CC88]/20">
        <Icon className="h-5 w-5 text-[#00FFA3]" />
      </div>
      <div className="flex-1">
        <h3 className="font-semibold text-white mb-1">{title}</h3>
        <p className="text-sm text-white/60">{description}</p>
      </div>
    </div>
  );
}
