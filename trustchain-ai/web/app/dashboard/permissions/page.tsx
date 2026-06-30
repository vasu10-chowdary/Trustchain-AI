'use client';
import Topbar from '@/components/layout/Topbar';
import { Shield, Key } from 'lucide-react';
import PermissionDashboard from '@/components/permissions/PermissionDashboard';
import PolicyManager from '@/components/permissions/PolicyManager';
import { DEMO_TRUST_SCORES, DEMO_POLICY_RULES } from '@/lib/demo-data';
import { toast } from '@/components/ui/toast';
import type { PolicyAction } from '@/lib/types';

export default function PermissionsPage() {
  const handlePolicyUpdate = (id: string, newAction: PolicyAction) => {
    toast({
      type: 'success',
      title: 'Policy Updated',
      message: `Rule ${id} action changed to ${newAction}. Changes applied.`,
    });
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Topbar title="Permissions & Policies" subtitle="Agent access control and visual policy management" />

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        
        {/* Permission Dashboard */}
        <section>
          <div className="flex items-center gap-2 mb-4 px-2">
            <Key className="w-5 h-5 text-indigo-400" />
            <div>
              <h2 className="font-semibold text-white text-lg">Agent Permissions Overview</h2>
              <p className="text-xs text-slate-500">Current allowed and blocked tool scopes per agent based on base configuration</p>
            </div>
          </div>
          
          <PermissionDashboard trustScores={DEMO_TRUST_SCORES} />
        </section>

        {/* Policy Manager */}
        <section>
          <div className="flex items-center gap-2 mb-4 px-2 pt-4">
            <Shield className="w-5 h-5 text-indigo-400" />
            <div>
              <h2 className="font-semibold text-white text-lg">Visual Policy Manager</h2>
              <p className="text-xs text-slate-500">Manage granular access control rules. ArmorIQ enforces these policies during execution.</p>
            </div>
          </div>

          <PolicyManager rules={DEMO_POLICY_RULES} onUpdate={handlePolicyUpdate} />
        </section>

      </div>
    </div>
  );
}
