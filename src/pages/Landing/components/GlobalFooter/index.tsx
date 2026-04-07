import { Link } from 'react-router-dom';
import { HeartIcon } from '@heroicons/react/24/outline';

export const GlobalFooter = () => {
  return (
    <footer className="bg-surface-1 border-t border-border">
      <div className="max-w-350 mx-auto px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="font-semibold mb-4">Product</h3>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li><a href="#features" className="hover:text-primary transition-colors">Features</a></li>
              <li><a href="#pricing" className="hover:text-primary transition-colors">Pricing</a></li>
              <li><a href="#demo" className="hover:text-primary transition-colors">Live Demo</a></li>
              <li><a href="#security" className="hover:text-primary transition-colors">Security</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Solutions</h3>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li><a href="/for-parents" className="hover:text-primary transition-colors">For Parents</a></li>
              <li><a href="/for-teachers" className="hover:text-primary transition-colors">For Teachers</a></li>
              <li><a href="/for-schools" className="hover:text-primary transition-colors">For Schools</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Resources</h3>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li><a href="#blog" className="hover:text-primary transition-colors">Blog</a></li>
              <li><a href="#guides" className="hover:text-primary transition-colors">Guides</a></li>
              <li><a href="#support" className="hover:text-primary transition-colors">Support</a></li>
              <li><a href="#api" className="hover:text-primary transition-colors">API Docs</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Company</h3>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li><a href="#about" className="hover:text-primary transition-colors">About</a></li>
              <li><a href="#careers" className="hover:text-primary transition-colors">Careers</a></li>
              <li><a href="#contact" className="hover:text-primary transition-colors">Contact</a></li>
              <li><a href="#press" className="hover:text-primary transition-colors">Press</a></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-border text-center text-sm text-text-secondary">
          <p className="flex items-center justify-center gap-1">
            Made with <HeartIcon className="w-4 h-4 text-danger" /> for educators everywhere
          </p>
          <p className="mt-2">© 2025 Atlas Analytics. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};