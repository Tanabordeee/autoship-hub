import { createContext, useContext, useState } from "react";

type Lang = "en" | "th";

interface ChangeLanguageType {
    lang: Lang;
    onLanguageChange: (lang: Lang) => void;
}

const ChangeLanguageContext = createContext<ChangeLanguageType | undefined>(
    undefined
);

export function ChangeLanguageProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const [lang, setLang] = useState<Lang>("th");

    return (
        <ChangeLanguageContext.Provider
            value={{ lang, onLanguageChange: setLang }}
        >
            {children}
        </ChangeLanguageContext.Provider>
    );
}

export function useChangeLanguage() {
    const context = useContext(ChangeLanguageContext);
    if (!context) {
        throw new Error(
            "useChangeLanguage must be used within ChangeLanguageProvider"
        );
    }
    return context;
}
