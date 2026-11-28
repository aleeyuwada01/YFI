import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_NEWS,
  INITIAL_OPPORTUNITIES,
  NORTHERN_STATES,
  NORTHERN_STATES_DIRECTORY,
} from '../data/yfiData';
import {
  buildCsvContent,
  computePlatformStats,
  countApplicationsByStatus,
  filterAdminApplications,
  filterAdminMembers,
  filterNewsItems,
  filterNorthernStates,
  filterOpportunities,
  findApplicationsByQuery,
  formatDeadlineDate,
  generateApplicationId,
  generateMemberId,
  getApplicationStageIndex,
  getRouteHash,
  parseAppRoute,
  updateMemberInList,
  validateAdminOpportunity,
  validateApplicationForm,
  validateGalleryItem,
  validateNewsItem,
  validateProfileForm,
  validateSiteUpdate,
  verifyAdminPasscode,
  type MemberProfile,
  type OpportunityApplication,
} from './yfiLogic';

test('NORTHERN_STATES contains all 19 Northern Nigerian states', () => {
  assert.equal(NORTHERN_STATES.length, 19);
  assert.ok(NORTHERN_STATES.includes('Kano'));
  assert.ok(NORTHERN_STATES.includes('Kaduna'));
  assert.ok(NORTHERN_STATES.includes('Sokoto'));
  assert.ok(NORTHERN_STATES.includes('Zamfara'));
});

test('filterOpportunities filters by category and search query accurately', () => {
  const all = filterOpportunities(INITIAL_OPPORTUNITIES, { query: '', category: 'All' });
  assert.equal(all.length, 4);

  const techOnly = filterOpportunities(INITIAL_OPPORTUNITIES, {
    query: '',
    category: 'Technology',
  });
  assert.equal(techOnly.length, 1);
  assert.equal(techOnly[0].category, 'Technology');

  const agritechMatch = filterOpportunities(INITIAL_OPPORTUNITIES, {
    query: 'agritech',
    category: 'All',
  });
  assert.equal(agritechMatch.length, 1);
  assert.equal(agritechMatch[0].category, 'Innovation');

  const hausaSearch = filterOpportunities(
    INITIAL_OPPORTUNITIES,
    { query: 'kasuwa', category: 'All' },
    'ha'
  );
  assert.equal(hausaSearch.length, 1);
  assert.equal(hausaSearch[0].category, 'Entrepreneurship');

  const none = filterOpportunities(INITIAL_OPPORTUNITIES, {
    query: 'nonexistent-xyz-term',
    category: 'All',
  });
  assert.equal(none.length, 0);
});

test('validateProfileForm rejects invalid or empty submissions and accepts valid profiles', () => {
  const emptyRes = validateProfileForm({
    fullName: '',
    email: 'invalid-email',
    phone: '123',
    state: 'Lagos',
    focusArea: '',
    goal: '',
  });
  assert.equal(emptyRes.valid, false);
  assert.ok(emptyRes.errors.fullName);
  assert.ok(emptyRes.errors.email);
  assert.ok(emptyRes.errors.phone);
  assert.ok(emptyRes.errors.state);
  assert.ok(emptyRes.errors.focusArea);

  const validRes = validateProfileForm({
    fullName: 'Amina Abdullahi',
    email: 'amina@example.com',
    phone: '+234 803 123 4567',
    state: 'Kano',
    focusArea: 'Technology',
    goal: 'Learn software engineering',
  });
  assert.equal(validRes.valid, true);
  assert.deepEqual(validRes.errors, {});
});

test('validateApplicationForm validates applicant fields and statement length', () => {
  const invalid = validateApplicationForm({
    fullName: 'A',
    email: 'bad',
    phone: '99',
    state: 'Lagos',
    statement: 'short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.state);
  assert.ok(invalid.errors.statement);

  const valid = validateApplicationForm({
    fullName: 'Amina Abdullahi',
    email: 'amina@example.com',
    phone: '08031234567',
    state: 'Kano',
    statement: 'I want to build community agritech software across Kano and Jigawa.',
  });
  assert.equal(valid.valid, true);
});

test('application tracking lookup and stage index work reliably', () => {
  const sampleApps: OpportunityApplication[] = [
    {
      id: 'YFI-APP-2026-0001',
      opportunityId: 'sample-edu-2026',
      opportunityTitle: 'Northern Scholars Merit Fellowship',
      opportunityCategory: 'Education',
      memberId: 'YFI-KAN-0001',
      fullName: 'Amina Abdullahi',
      email: 'amina@example.com',
      phone: '08031234567',
      state: 'Kano',
      statement: 'Applying for the Northern Scholars Merit Fellowship.',
      status: 'Shortlisted',
      adminNote: 'Invited for regional panel review.',
      submittedAt: '2026-11-28T00:00:00Z',
      updatedAt: '2026-11-28T01:00:00Z',
    },
  ];

  assert.equal(generateApplicationId(1), 'YFI-APP-2026-0001');
  assert.equal(findApplicationsByQuery(sampleApps, 'yfi-app-2026-0001').length, 1);
  assert.equal(findApplicationsByQuery(sampleApps, 'AMINA@EXAMPLE.COM').length, 1);
  assert.equal(findApplicationsByQuery(sampleApps, 'YFI-KAN-0001').length, 1);
  assert.equal(findApplicationsByQuery(sampleApps, 'YFI-APP-2026-9999').length, 0);
  assert.equal(getApplicationStageIndex('Submitted'), 0);
  assert.equal(getApplicationStageIndex('Under Review'), 1);
  assert.equal(getApplicationStageIndex('Shortlisted'), 2);
  assert.equal(getApplicationStageIndex('Accepted'), 3);
  assert.equal(getApplicationStageIndex('Not Selected'), 3);
});

test('CMS validators reject invalid inputs and accept valid news, gallery, and site updates', () => {
  assert.equal(
    validateNewsItem({
      title: 'Hi',
      category: 'Announcement',
      date: 'invalid',
      summary: 'short',
      content: '',
    }).valid,
    false
  );
  assert.equal(
    validateNewsItem({
      title: 'Kano Tech Summit Registration Opens',
      category: 'Event',
      date: '2026-12-01',
      summary: 'Youth founders across all 19 Northern states are invited to register.',
      content: 'Detailed agenda and speaker highlights.',
    }).valid,
    true
  );

  assert.equal(
    validateGalleryItem({
      title: 'A',
      caption: 'short',
      location: 'Kano',
      date: '2026-11-28',
      imageUrl: 'javascript:alert(1)',
    }).valid,
    false
  );
  assert.equal(
    validateGalleryItem({
      title: 'Kaduna Robotics Showcase',
      caption: 'Youth engineers demonstrating autonomous irrigation prototypes.',
      location: 'Kaduna',
      date: '2026-11-28',
      imageUrl: '/images/yfi-tech-workshop.jpg',
    }).valid,
    true
  );

  assert.equal(
    validateSiteUpdate({
      title: 'Hi',
      message: 'short',
      date: 'not-a-date',
    }).valid,
    false
  );
  assert.equal(
    validateSiteUpdate({
      title: 'Q1 Fellowship Deadlines Extended',
      message: 'Applications for Northern Scholars remain open through February 2027.',
      date: '2026-11-28',
    }).valid,
    true
  );
});

test('validateAdminOpportunity validates required fields properly', () => {
  const invalid = validateAdminOpportunity({
    title: 'Hi',
    category: 'Education',
    status: 'Open',
    deadline: 'not-a-date',
    location: '',
    summary: 'Too short',
    eligibility: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.deadline);
  assert.ok(invalid.errors.summary);

  const valid = validateAdminOpportunity({
    title: 'Northern STEM Research Bootcamp',
    category: 'Education',
    status: 'Open',
    deadline: '2027-04-01',
    location: 'Kaduna',
    summary: 'A sample intensive research methods workshop for Northern university students.',
    eligibility: 'Undergraduates across the 19 states',
  });
  assert.equal(valid.valid, true);
});

test('verifyAdminPasscode checks passcode safely', () => {
  assert.equal(verifyAdminPasscode('YFI2026'), true);
  assert.equal(verifyAdminPasscode(' yfi2026 '), true);
  assert.equal(verifyAdminPasscode('wrong'), false);
  assert.equal(verifyAdminPasscode(''), false);
});

test('computePlatformStats and helpers compute expected values', () => {
  const stats = computePlatformStats(
    [
      {
        id: 'YFI-KAN-0001',
        fullName: 'Musa Bello',
        email: 'musa@example.com',
        phone: '08012345678',
        state: 'Kano',
        focusArea: 'Innovation',
        goal: '',
        createdAt: '2026-11-28T00:00:00Z',
      },
      {
        id: 'YFI-KAD-0002',
        fullName: 'Zainab Umar',
        email: 'zainab@example.com',
        phone: '08087654321',
        state: 'Kaduna',
        focusArea: 'Education',
        goal: '',
        createdAt: '2026-11-28T00:00:00Z',
      },
    ],
    INITIAL_OPPORTUNITIES
  );

  assert.equal(stats.northernStates, 19);
  assert.equal(stats.focusAreas, 4);
  assert.equal(stats.registeredMembers, 2);
  assert.equal(stats.sampleOpportunities, 4);
  assert.equal(stats.statesRepresented, 2);
  assert.equal(stats.totalApplications, 0);

  assert.equal(generateMemberId('Sokoto', 7), 'YFI-SOK-0007');
  assert.ok(formatDeadlineDate('2027-02-15').includes('2027'));
});

test('parseAppRoute and getRouteHash resolve all dedicated routes accurately', () => {
  assert.equal(parseAppRoute(''), 'home');
  assert.equal(parseAppRoute('#/'), 'home');
  assert.equal(parseAppRoute('#opportunities'), 'home');
  assert.equal(parseAppRoute('#/opportunities'), 'opportunities');
  assert.equal(parseAppRoute('#/updates'), 'updates');
  assert.equal(parseAppRoute('#/states'), 'states');
  assert.equal(parseAppRoute('#/register'), 'register');
  assert.equal(parseAppRoute('#/admin'), 'admin');
  assert.equal(parseAppRoute('#/admin/news'), 'admin');
  assert.equal(parseAppRoute('#/profile'), 'profile');
  assert.equal(parseAppRoute('#/profile/applications'), 'profile');
  assert.equal(parseAppRoute('/opportunities'), 'opportunities');
  assert.equal(parseAppRoute('/admin'), 'admin');
  assert.equal(parseAppRoute('/states'), 'states');
  assert.equal(parseAppRoute('/updates'), 'updates');
  assert.equal(parseAppRoute('/register'), 'register');
  assert.equal(parseAppRoute('/profile'), 'profile');

  assert.equal(getRouteHash('home'), '#/');
  assert.equal(getRouteHash('opportunities'), '#/opportunities');
  assert.equal(getRouteHash('updates'), '#/updates');
  assert.equal(getRouteHash('states'), '#/states');
  assert.equal(getRouteHash('register'), '#/register');
  assert.equal(getRouteHash('profile'), '#/profile');
  assert.equal(getRouteHash('admin'), '#/admin');
});

test('NORTHERN_STATES_DIRECTORY and filterNorthernStates cover all 19 states accurately', () => {
  assert.equal(NORTHERN_STATES_DIRECTORY.length, 19);
  assert.equal(
    filterNorthernStates(NORTHERN_STATES_DIRECTORY, '', 'North-West').length,
    7
  );
  assert.equal(
    filterNorthernStates(NORTHERN_STATES_DIRECTORY, '', 'North-East').length,
    6
  );
  assert.equal(
    filterNorthernStates(NORTHERN_STATES_DIRECTORY, '', 'North-Central').length,
    6
  );
  const josResult = filterNorthernStates(NORTHERN_STATES_DIRECTORY, 'jos', 'All');
  assert.equal(josResult.length, 1);
  assert.equal(josResult[0].name, 'Plateau');
});

test('updateMemberInList updates the targeted member profile immutably', () => {
  const initial = [
    {
      id: 'YFI-KAN-0001',
      fullName: 'Amina Abdullahi',
      email: 'amina@example.com',
      phone: '08031234567',
      state: 'Kano',
      focusArea: 'Technology' as const,
      goal: 'Initial goal',
      createdAt: '2026-11-28T00:00:00Z',
    },
  ];

  const updated = updateMemberInList(initial, 'YFI-KAN-0001', {
    fullName: 'Amina Abdullahi',
    email: 'amina@yfi.ng',
    phone: '08039998888',
    state: 'Kaduna',
    focusArea: 'Innovation',
    goal: 'Clean energy hardware prototyping',
  });

  assert.equal(updated[0].state, 'Kaduna');
  assert.equal(updated[0].focusArea, 'Innovation');
  assert.equal(updated[0].goal, 'Clean energy hardware prototyping');
  assert.equal(initial[0].state, 'Kano');
});

test('filterAdminMembers filters accurately by name, state, focus area, and ID', () => {
  const members: MemberProfile[] = [
    {
      id: 'YFI-KAN-0001',
      fullName: 'Amina Abdullahi',
      email: 'amina@kanotech.ng',
      phone: '08031234567',
      state: 'Kano',
      focusArea: 'Technology',
      goal: 'Software engineering',
      createdAt: '2026-11-28T00:00:00Z',
    },
    {
      id: 'YFI-KAD-0002',
      fullName: 'Ibrahim Musa',
      email: 'ibrahim@kaduna.ng',
      phone: '08098765432',
      state: 'Kaduna',
      focusArea: 'Education',
      goal: 'STEM fellowship',
      createdAt: '2026-11-28T00:00:00Z',
    },
    {
      id: 'YFI-BOR-0003',
      fullName: 'Fatima Bukar',
      email: 'fatima@borno.ng',
      phone: '08055554444',
      state: 'Borno',
      focusArea: 'Entrepreneurship',
      goal: 'Agribusiness venture',
      createdAt: '2026-11-28T00:00:00Z',
    },
  ];

  assert.equal(
    filterAdminMembers(members, { query: 'amina', state: 'All', focusArea: 'All' }).length,
    1
  );
  assert.equal(
    filterAdminMembers(members, { query: 'kaduna', state: 'All', focusArea: 'All' })[0]
      .fullName,
    'Ibrahim Musa'
  );
  assert.equal(
    filterAdminMembers(members, { query: '', state: 'Borno', focusArea: 'All' })[0].id,
    'YFI-BOR-0003'
  );
  assert.equal(
    filterAdminMembers(members, { query: '', state: 'Kano', focusArea: 'Education' }).length,
    0
  );
});

test('filterAdminApplications and countApplicationsByStatus handle status, state, and search queries', () => {
  const apps: OpportunityApplication[] = [
    {
      id: 'YFI-APP-2026-0001',
      opportunityId: 'sample-edu-2026',
      opportunityTitle: 'Northern Scholars Merit Fellowship',
      opportunityCategory: 'Education',
      memberId: 'YFI-KAN-0001',
      fullName: 'Amina Abdullahi',
      email: 'amina@kanotech.ng',
      phone: '08031234567',
      state: 'Kano',
      statement: 'Applying for merit fellowship.',
      status: 'Submitted',
      submittedAt: '2026-11-28T00:00:00Z',
      updatedAt: '2026-11-28T00:00:00Z',
    },
    {
      id: 'YFI-APP-2026-0002',
      opportunityId: 'sample-tech-2026',
      opportunityTitle: 'Northern Youth Digital & Software Track',
      opportunityCategory: 'Technology',
      memberId: 'YFI-KAD-0002',
      fullName: 'Ibrahim Musa',
      email: 'ibrahim@kaduna.ng',
      phone: '08098765432',
      state: 'Kaduna',
      statement: 'Applying for software track.',
      status: 'Shortlisted',
      submittedAt: '2026-11-28T01:00:00Z',
      updatedAt: '2026-11-28T02:00:00Z',
    },
  ];

  const counts = countApplicationsByStatus(apps);
  assert.equal(counts.All, 2);
  assert.equal(counts.Submitted, 1);
  assert.equal(counts.Shortlisted, 1);
  assert.equal(counts.Accepted, 0);

  assert.equal(
    filterAdminApplications(apps, { query: '', status: 'Shortlisted', state: 'All' })[0].id,
    'YFI-APP-2026-0002'
  );
  assert.equal(
    filterAdminApplications(apps, { query: 'fellowship', status: 'Submitted', state: 'Kano' })
      .length,
    1
  );
  assert.equal(
    filterAdminApplications(apps, { query: 'YFI-APP-2026-0002', status: 'All', state: 'Kaduna' })
      .length,
    1
  );
});

test('filterOpportunities supports status filter and deadline sorting, and filterNewsItems + buildCsvContent work', () => {
  const closingSoon = filterOpportunities(INITIAL_OPPORTUNITIES, {
    query: '',
    category: 'All',
    status: 'Closing Soon',
  });
  assert.equal(closingSoon.length, 1);
  assert.equal(closingSoon[0].status, 'Closing Soon');

  const sortedByDeadline = filterOpportunities(INITIAL_OPPORTUNITIES, {
    query: '',
    category: 'All',
    sort: 'deadline-asc',
  });
  assert.equal(sortedByDeadline[0].deadline, '2026-12-20');

  const programmeNews = filterNewsItems(INITIAL_NEWS, '', 'Programme', 'en');
  assert.equal(programmeNews.length, 1);
  assert.equal(programmeNews[0].category, 'Programme');

  const csv = buildCsvContent(
    ['ID', 'Name', 'Note'],
    [['YFI-KAN-0001', 'Amina, Abdullahi', 'Focus "Tech"']]
  );
  assert.ok(csv.includes('"Amina, Abdullahi"'));
  assert.ok(csv.includes('"Focus ""Tech"""'));
});

