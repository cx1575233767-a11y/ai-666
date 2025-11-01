import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SiWechat, SiAlipay } from "react-icons/si";

export default function Billing() {
  const { t } = useTranslation();

  const plans = [
    {
      name: "Free",
      price: "$0",
      period: t("billing.perMonth"),
      features: [
        t("billing.freeFeature1"),
        t("billing.freeFeature2"),
        t("billing.freeFeature3"),
      ],
      current: true,
    },
    {
      name: "Pro",
      price: "$29",
      period: t("billing.perMonth"),
      features: [
        t("billing.proFeature1"),
        t("billing.proFeature2"),
        t("billing.proFeature3"),
        t("billing.proFeature4"),
        t("billing.proFeature5"),
      ],
      highlighted: true,
    },
  ];

  const paymentMethods = [
    {
      name: t("billing.wechatPay"),
      icon: <SiWechat className="w-6 h-6" />,
      available: true,
    },
    {
      name: t("billing.alipay"),
      icon: <SiAlipay className="w-6 h-6" />,
      available: true,
    },
    {
      name: "TRX-USDT",
      icon: <span className="text-xl font-bold">₮</span>,
      available: true,
    },
  ];

  return (
    <div className="space-y-8 p-6">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent" data-testid="title-billing">
          {t("billing.title")}
        </h1>
        <p className="text-muted-foreground">{t("billing.subtitle")}</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {plans.map((plan, index) => (
          <Card
            key={index}
            className={`relative ${
              plan.highlighted
                ? "border-primary shadow-lg shadow-primary/20"
                : ""
            }`}
            data-testid={`plan-card-${index}`}
          >
            {plan.highlighted && (
              <div className="absolute -top-4 left-0 right-0 flex justify-center">
                <Badge className="bg-gradient-to-r from-primary to-primary/80 text-white px-6 py-1">
                  <Sparkles className="w-3 h-3 mr-1" />
                  {t("billing.recommended")}
                </Badge>
              </div>
            )}
            
            <CardHeader className="text-center pb-8 pt-6">
              <CardTitle className="text-2xl mb-2">{plan.name}</CardTitle>
              <div className="space-y-1">
                <div className="text-4xl font-bold">{plan.price}</div>
                <div className="text-sm text-muted-foreground">{plan.period}</div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              <ul className="space-y-3">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                className={`w-full ${
                  plan.highlighted
                    ? "bg-gradient-to-r from-primary to-primary/80"
                    : ""
                }`}
                variant={plan.highlighted ? "default" : "outline"}
                disabled={plan.current}
                data-testid={`button-select-plan-${index}`}
              >
                {plan.current ? t("billing.currentPlan") : t("billing.selectPlan")}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>{t("billing.paymentMethods")}</CardTitle>
          <CardDescription>{t("billing.paymentMethodsDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            {paymentMethods.map((method, index) => (
              <div
                key={index}
                className="p-4 border rounded-lg flex flex-col items-center gap-2 hover-elevate"
                data-testid={`payment-method-${index}`}
              >
                <div className="text-primary">{method.icon}</div>
                <div className="text-sm font-medium text-center">{method.name}</div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground text-center">
              {t("billing.comingSoon")}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
