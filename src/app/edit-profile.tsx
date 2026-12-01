import { useRouter } from 'expo-router';
import { useState } from 'react';

import { EditScreen } from '@/components/layout/EditScreen';
import { FormMessage } from '@/components/ui/FormMessage';
import { ProfileFormFields } from '@/features/profile/components/ProfileFormFields';
import { EMPTY_PROFILE, type ProfileField, type ProfileValues } from '@/features/profile/types';
import { missingFields, validateProfile, type ProfileErrors } from '@/features/profile/validation';
import { useProfile } from '@/providers/ProfileProvider';

/** Change your saved profile details. Edits stay local until Save, so backing out discards them. */
export default function EditProfileScreen() {
  const router = useRouter();
  const { saved, save } = useProfile();

  const [values, setValues] = useState<ProfileValues>(saved?.values ?? EMPTY_PROFILE);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [formError, setFormError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const change = (field: ProfileField) => (value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSave = async () => {
    const found = validateProfile(values);
    setErrors(found);
    setFormError(undefined);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    const result = await save(values);
    setSaving(false);
    if (!result.ok) {
      if (result.field) setErrors({ [result.field]: result.message });
      else setFormError(`Couldn't save your profile: ${result.message}`);
      return;
    }
    router.back();
  };

  return (
    <EditScreen
      title="Edit profile"
      onSave={handleSave}
      saveDisabled={missingFields(values).length > 0}
      saving={saving}>
      <ProfileFormFields values={values} errors={errors} onChange={change} />
      {formError ? <FormMessage>{formError}</FormMessage> : null}
    </EditScreen>
  );
}