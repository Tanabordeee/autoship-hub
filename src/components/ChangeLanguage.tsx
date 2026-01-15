import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useChangeLanguage } from "@/contexts/ChangeLanguageContext";

export function ChangeLanguage() {
    const { lang, onLanguageChange } = useChangeLanguage();

    return (
        <div className="flex items-center gap-3">
            <Label className={lang === "th" ? "font-bold" : "text-muted-foreground"}>
                TH
            </Label>

            <Switch
                checked={lang === "th"}
                onCheckedChange={(checked) =>
                    onLanguageChange(checked ? "th" : "en")
                }
            />

            <Label className={lang === "en" ? "font-bold" : "text-muted-foreground"}>
                EN
            </Label>
        </div>
    );
}
