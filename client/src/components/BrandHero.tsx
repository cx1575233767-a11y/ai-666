import { Brain, Shield, Building2, AlertTriangle } from "lucide-react";
import { FeatureItem } from "./FeatureItem";
import { Ticker } from "./Ticker";

export function BrandHero() {
  return (
    <div className="max-w-xl mx-auto px-6 space-y-8">
      <div className="space-y-4">
        <h1 className="text-4xl lg:text-5xl font-bold text-white leading-tight">
          多币种 AI 量化
          <br />
          <span className="bg-gradient-to-r from-[#00FFA3] to-[#00CC88] bg-clip-text text-transparent">
            交易平台
          </span>
        </h1>
        <p className="text-lg text-white/60">
          接入 OKX / Gate，K 线、AI 策略、风控一站式
        </p>
      </div>

      <div className="space-y-3">
        <FeatureItem
          icon={Brain}
          title="AI 策略"
          description="实时 BUY/SELL/HOLD 与中文理由"
        />
        <FeatureItem
          icon={Shield}
          title="智能风控"
          description="止盈 / 止损 / 移动止损"
        />
        <FeatureItem
          icon={Building2}
          title="多交易所"
          description="OKX / Gate API 接入"
        />
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-medium text-white/60">实时行情</h3>
        <Ticker />
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-medium text-white/60">受支持交易所</h3>
        <div className="flex items-center gap-6">
          <div className="text-2xl font-bold text-white/40 hover:text-white/60 transition-colors">
            OKX
          </div>
          <div className="text-2xl font-bold text-white/40 hover:text-white/60 transition-colors">
            Gate
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-white/10">
        <div className="flex items-center gap-2 text-xs text-white/40">
          <AlertTriangle className="h-3 w-3 flex-shrink-0" />
          <p>加密货币交易存在高风险，请谨慎投资。</p>
        </div>
      </div>
    </div>
  );
}
