import { LayoutDashboard, TrendingUp, Brain, ShoppingCart, Key, Settings, LogOut, Lock, Sparkles } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { UpgradeDialog } from "./UpgradeDialog";

const getMainMenuItems = (t: any) => [
  {
    title: t("nav.dashboard"),
    url: "/",
    icon: LayoutDashboard,
    testId: "link-dashboard",
  },
  {
    title: t("nav.markets"),
    url: "/markets",
    icon: TrendingUp,
    testId: "link-markets",
  },
  {
    title: t("nav.analysis"),
    url: "/analysis",
    icon: Brain,
    testId: "link-analysis",
  },
  {
    title: t("nav.orders"),
    url: "/orders",
    icon: ShoppingCart,
    testId: "link-orders",
  },
  {
    title: t("nav.strategies"),
    url: "/strategies",
    icon: Sparkles,
    requirePro: true,
    testId: "link-strategies",
  },
  {
    title: t("nav.apiKeys"),
    url: "/keys",
    icon: Key,
    testId: "link-apikeys",
  },
  {
    title: t("nav.billing"),
    url: "/billing",
    icon: Lock,
    testId: "link-billing",
  },
];

const getSettingsItems = (t: any) => [
  {
    title: t("nav.settings"),
    url: "/settings",
    icon: Settings,
    testId: "link-settings",
  },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { toast } = useToast();
  const { t } = useTranslation();
  const { user, logout, hasProAccess, isOwner } = useAuth();
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);

  const mainMenuItems = getMainMenuItems(t);
  const settingsItems = getSettingsItems(t);

  const handleLogout = () => {
    logout();
    window.location.href = "/login";
    toast({
      title: "已退出登录",
      description: "您已成功退出账户",
    });
  };

  const handleProItemClick = (e: React.MouseEvent, item: any) => {
    if (item.requirePro && !hasProAccess) {
      e.preventDefault();
      if (!isOwner) {
        setShowUpgradeDialog(true);
      }
    }
  };

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <div className="px-4 py-6">
            <h1 className="text-xl font-semibold text-foreground">Crypto AI</h1>
            <p className="text-sm text-muted-foreground">智能交易平台</p>
          </div>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>{t("nav.dashboard")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild={!item.requirePro || hasProAccess}
                    isActive={location === item.url}
                    data-testid={item.testId}
                    onClick={(e) => handleProItemClick(e, item)}
                  >
                    {!item.requirePro || hasProAccess ? (
                      <Link href={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                        {item.requirePro && !isOwner && (
                          <span className="ml-auto text-xs text-primary">PRO</span>
                        )}
                      </Link>
                    ) : (
                      <div className="flex items-center w-full">
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                        <Lock className="h-3 w-3 ml-auto text-muted-foreground" />
                      </div>
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>{t("nav.settings")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {settingsItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url} data-testid={item.testId}>
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <Button
          variant="outline"
          className="w-full justify-start"
          onClick={handleLogout}
          data-testid="button-logout"
        >
          <LogOut className="h-4 w-4 mr-2" />
          {t("nav.logout")}
        </Button>
      </SidebarFooter>

      <UpgradeDialog open={showUpgradeDialog} onOpenChange={setShowUpgradeDialog} />
    </Sidebar>
  );
}
