import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#F2F6FA] flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8 text-center space-y-5">
        <div className="mx-auto h-14 w-14 rounded-2xl bg-[#256D85]/10 text-[#256D85] flex items-center justify-center">
          <Compass className="h-7 w-7" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-[#142D4E]">Page Not Found</h1>
          <p className="text-sm text-[#142D4E]/70">
            The page you requested could not be found in MindBridge.
          </p>
        </div>
        <Link to="/" className="inline-block">
          <Button variant="primary">Return Home</Button>
        </Link>
      </Card>
    </div>
  );
}
