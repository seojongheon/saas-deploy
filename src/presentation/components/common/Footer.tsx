import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-surface-container-lowest border-t border-outline-variant mt-auto">
      <div className="flex flex-col md:flex-row justify-between items-center py-8 px-margin-desktop max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop gap-4 font-label-sm text-label-sm text-on-surface-variant">
        <div className="font-label-md text-label-md font-bold text-primary">
          CloudNote
        </div>
        <div>
          © 2026 CloudNote Inc. All rights reserved.
        </div>
        <div className="flex gap-6 opacity-80 hover:opacity-100 transition-opacity">
          <Link className="hover:text-primary transition-colors" href="#">Privacy Policy</Link>
          <Link className="hover:text-primary transition-colors" href="#">Terms of Service</Link>
          <Link className="hover:text-primary transition-colors" href="#">Cookie Policy</Link>
        </div>
      </div>
    </footer>
  );
}
