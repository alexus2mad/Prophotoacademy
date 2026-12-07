import { pageMember } from '@/lib/auth/server';
import { getContent } from '@/lib/content';
import { listPromoCodes } from '@/lib/commerce/promo';
import { promoPrograms } from '@/lib/commerce/promo-programs';
import { WorkspaceShell } from '@/components/templates/WorkspaceShell/WorkspaceShell';
import { AdminPromoCodes } from '@/components/organisms/AdminPromoCodes/AdminPromoCodes';
export default async function PromoCodes() {
  const member = await pageMember('/admin/promo-codes', true);
  const programs = promoPrograms(await getContent());
  return (
    <WorkspaceShell member={member} section="promo-codes" admin>
      <AdminPromoCodes codes={await listPromoCodes()} programs={programs} />
    </WorkspaceShell>
  );
}
