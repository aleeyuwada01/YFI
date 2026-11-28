import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeOnboardingProgress,
  getMemberInitials,
  getNextOnboardingStep,
  getPreviewMemberId,
  getPreviousOnboardingStep,
  getStepBackMeta,
  validateOnboardingStep,
} from './profileOnboarding';
import type { ProfileFormInput } from './yfiLogic';

const EMPTY_FORM: ProfileFormInput = {
  fullName: '',
  email: '',
  phone: '',
  state: '',
  focusArea: '',
  goal: '',
};

test('validateOnboardingStep validates Step 1 identity fields independently of Step 2', () => {
  const step1Fail = validateOnboardingStep(1, EMPTY_FORM, 'en');
  assert.equal(step1Fail.valid, false);
  assert.ok(step1Fail.errors.fullName);
  assert.ok(step1Fail.errors.email);
  assert.ok(step1Fail.errors.phone);
  assert.equal(step1Fail.errors.state, undefined);
  assert.equal(step1Fail.errors.focusArea, undefined);

  const step1Pass = validateOnboardingStep(
    1,
    {
      ...EMPTY_FORM,
      fullName: 'Amina Abdullahi',
      email: 'amina@example.com',
      phone: '+234 803 123 4567',
    },
    'en'
  );
  assert.equal(step1Pass.valid, true);
  assert.deepEqual(step1Pass.errors, {});
});

test('validateOnboardingStep validates Step 2 state and focus area independently', () => {
  const step2Fail = validateOnboardingStep(2, EMPTY_FORM, 'ha');
  assert.equal(step2Fail.valid, false);
  assert.ok(step2Fail.errors.state);
  assert.ok(step2Fail.errors.focusArea);
  assert.equal(step2Fail.errors.fullName, undefined);

  const step2Pass = validateOnboardingStep(
    2,
    {
      ...EMPTY_FORM,
      state: 'Katsina',
      focusArea: 'Technology',
    },
    'en'
  );
  assert.equal(step2Pass.valid, true);
});

test('computeOnboardingProgress tracks required fields accurately up to 100%', () => {
  const initial = computeOnboardingProgress(EMPTY_FORM);
  assert.equal(initial.completedFields, 0);
  assert.equal(initial.percent, 0);

  const partial = computeOnboardingProgress({
    ...EMPTY_FORM,
    fullName: 'Sadiq Bello',
    email: 'sadiq@kano.ng',
    state: 'Kano',
  });
  assert.equal(partial.completedFields, 3);
  assert.ok(partial.percent >= 50 && partial.percent < 100);

  const complete = computeOnboardingProgress({
    fullName: 'Sadiq Bello',
    email: 'sadiq@kano.ng',
    phone: '08031234567',
    state: 'Kano',
    focusArea: 'Innovation',
    goal: 'Build clean energy tools',
  });
  assert.equal(complete.completedFields, 5);
  assert.equal(complete.percent, 100);
});

test('getPreviewMemberId and getMemberInitials format live pass credentials cleanly', () => {
  assert.equal(getPreviewMemberId('', 4), 'YFI-NTH-0004');
  assert.equal(getPreviewMemberId('Katsina', 4), 'YFI-KAT-0004');
  assert.equal(getPreviewMemberId('Sokoto', 12), 'YFI-SOK-0012');

  assert.equal(getMemberInitials(''), 'YF');
  assert.equal(getMemberInitials('Amina'), 'AM');
  assert.equal(getMemberInitials('Amina Yusuf Abdullahi'), 'AA');
});

test('step traversal helpers navigate forward and backward cleanly across all 3 steps', () => {
  assert.equal(getPreviousOnboardingStep(1), null);
  assert.equal(getPreviousOnboardingStep(2), 1);
  assert.equal(getPreviousOnboardingStep(3), 2);

  assert.equal(getNextOnboardingStep(1), 2);
  assert.equal(getNextOnboardingStep(2), 3);
  assert.equal(getNextOnboardingStep(3), null);

  const backFromStep1 = getStepBackMeta(1, 'en');
  assert.equal(backFromStep1.targetStep, null);
  assert.equal(backFromStep1.buttonLabel, 'Back to Home');

  const backFromStep2En = getStepBackMeta(2, 'en');
  assert.equal(backFromStep2En.targetStep, 1);
  assert.equal(backFromStep2En.buttonLabel, 'Back to 01 · Identity');
  assert.equal(backFromStep2En.shortLabel, 'Previous');

  const backFromStep3Ha = getStepBackMeta(3, 'ha');
  assert.equal(backFromStep3Ha.targetStep, 2);
  assert.equal(backFromStep3Ha.buttonLabel, 'Koma 02 · Jiha da Fanni');
  assert.equal(backFromStep3Ha.shortLabel, 'Baya');
});

