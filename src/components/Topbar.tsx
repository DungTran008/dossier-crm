import { Bell, Menu, Search, User } from "lucide-react";
import { Link } from "react-router-dom";

export default function Topbar() {
  return (
    <header className="bg-[#fbf9f2] dark:bg-stone-950/80 backdrop-blur-md text-orange-800 dark:text-orange-500 font-serif text-stone-900 dark:text-stone-100 docked full-width top-0 sticky bg-[#f5f4ed] dark:bg-stone-900 flat no shadows hover:text-orange-700 transition-colors flex justify-between items-center w-full px-8 py-4 z-10 border-none shadow-none">
      <div className="flex items-center gap-4 flex-1 md:hidden">
        <button className="text-on-surface hover:text-primary transition-colors">
          <Menu className="w-6 h-6" />
        </button>
        <div className="font-serif italic text-2xl text-orange-900 dark:text-orange-500 font-headline">The Editorial CRM</div>
      </div>

      {/* Search Bar */}
      <div className="hidden md:flex flex-1 max-w-md items-center bg-surface-container-lowest rounded-full px-4 py-2 ring-1 ring-outline-variant/30 focus-within:ring-primary focus-within:ring-2 transition-all">
        <Search className="w-5 h-5 text-on-surface-variant mr-2" />
        <input 
          type="text" 
          placeholder="Search dossier..." 
          className="bg-transparent border-none outline-none w-full text-sm font-body text-on-surface placeholder:text-on-surface-variant/50 focus:ring-0 p-0" 
        />
      </div>

      {/* Trailing Actions */}
      <div className="flex items-center gap-4 md:gap-6 ml-auto">
        <Link 
          to="/leads/add"
          className="hidden md:flex items-center justify-center gap-2 bg-gradient-to-br from-primary to-primary-container text-on-primary px-5 py-2.5 rounded-lg shadow-sm hover:shadow-md transition-all font-body text-sm font-medium"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          Add Lead
        </Link>
        <button className="text-on-surface-variant hover:text-primary transition-colors relative">
          <Bell className="w-6 h-6" />
          <span className="absolute top-0 right-0 w-2 h-2 bg-primary rounded-full border-2 border-background"></span>
        </button>
        <div className="w-10 h-10 rounded-full bg-surface-container-high border-2 border-surface-container-lowest overflow-hidden flex items-center justify-center shrink-0 shadow-sm cursor-pointer hover:border-primary/30 transition-colors">
          <img 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBU0NGaDVxqnoJV-EutmIHW9c0rT87g_kFyAypTMJTCkzfV1cTRCLTWBVOabKjbeJxqYjzOwstR0b9qNM2higASrwmygIhHZIH6krvaIXpgk4uA3EN5bB8Mu9hml_VIp0BV8e8nfi7RJxaEvl9gPrsdrxvixwlg0wOcjZHO8M-nI9wU7Gm8hlaWJqQA4JbZmZck7sK61xrjzBOtsRN2gkZff_khocaFRYLI2Aq1Sdo5IMS3EzMKtegoMv_QV6DfTq5ADlvVHN2LT1A" 
            alt="User profile" 
            className="w-full h-full object-cover" 
          />
        </div>
      </div>
    </header>
  );
}
