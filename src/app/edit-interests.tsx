import { useRouter } from 'expo-router';
import { useState } from 'react';

import { EditScreen } from '@/components/layout/EditScreen';
import { AppText } from '@/components/ui/AppText';
import { FormMessage } from '@/components/ui/FormMessage';
import { Brand } from '@/constants/brand';
import { saveInterests } from '@/features/interests/api';
import { InterestSection } from '@/features/onboarding/components/InterestSection';
import { INTEREST_CATEGORIES, MIN_INTERESTS } from '@/features/onboarding/data/interestOptions';
import { useAuth } from '@/providers/AuthProvider';
import { useOnboarding } from '@/providers/OnboardingProvider';
import { useProfile } from '@/providers/ProfileProvider';

/** Change your saved interests. Edits stay local until Save, so backing out discards them. */
export default function EditInterestsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { interestIds, setInterestIds } = useOnboarding();
  const { markInterestsSaved } = useProfile();

  const [selected, setSelected] = useState<string[]>(interestIds);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();

  const toggle = (id: string) =>
    setSelected((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  const remaining = Math.max(0, MIN_INTERESTS - selected.length);

  const handleSave = async () => {
    if (!user || remaining > 0) return;
    setError(undefined);
    setSaving(true);
    const result = await saveInterests(user.id, selected);
    setSaving(false);
    if (!result.ok) {
      setError(`Couldn't save your interests: ${result.message}`);
      return;
    }
    setInterestIds(selected);
    markInterestsSaved(selected.length);
    router.back();
  };

  return (
    <EditScreen
      title="Edit interests"
      subtitle={`Pick at least ${MIN_INTERESTS}. More interests help us find you a better group.`}
      onSave={handleSave}
      saveDisabled={remaining > 0}
      saving={saving}>
      {INTEREST_CATEGORIES.map((category) => (
        <InterestSection key={category.id} category={category} selectedIds={selected} onToggle={toggle} />
      ))}
      {remaining > 0 ? (
        <AppText variant="caption" color={Brand.textMuted}>
          {`${selected.length} selected. Pick ${remaining} more to save.`}
        </AppText>
      ) : null}
      {error ? <FormMessage>{error}</FormMessage> : null}
    </EditScreen>
  );
}