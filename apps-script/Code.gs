/**
 * Pageframe — Google Apps Script Web App API & Google Sheets Database
 *
 * SETUP:
 * 1. Create a Google Sheet and open Extensions -> Apps Script.
 * 2. Paste this file into Code.gs and copy appsscript.json into your manifest.
 * 3. In Project Settings -> Script Properties, add:
 *      - API_SECRET: a long random secret (32+ chars), matching GOOGLE_APPS_SCRIPT_SECRET on the server.
 *      - SPREADSHEET_ID: (optional) only needed if using a standalone script instead of a container-bound sheet.
 * 4. Run setupDatabase() once from the Apps Script editor and approve permissions.
 * 5. Deploy -> New deployment -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 6. Copy the Web App URL into GOOGLE_APPS_SCRIPT_URL in your server environment variables.
 *
 * Security note: All private operations run over HTTPS POST and require API_SECRET in the JSON body.
 * Passwords are already hashed with salted scrypt by the Node/Express server before reaching Google Sheets.
 */

var SHEET_SCHEMAS = {
  Users: [
    'id', 'email', 'name', 'company', 'avatarUrl', 'passwordHash', 'role',
    'status', 'plan', 'tokenVersion', 'resetTokenHash', 'resetTokenExpiresAt',
    'createdAt', 'updatedAt', 'lastLoginAt'
  ],
  LandingPages: [
    'id', 'userId', 'title', 'slug', 'category', 'status', 'templateId',
    'layoutVariant', 'themeJson', 'seoJson', 'sectionsJson', 'viewCount',
    'publishedUrl', 'publishedAt', 'createdAt', 'updatedAt'
  ],
  Templates: [
    'id', 'name', 'category', 'description', 'tier', 'featured', 'layoutVariant',
    'previewScene', 'themeJson', 'seoJson', 'sectionsJson', 'createdBy',
    'createdAt', 'updatedAt'
  ],
  Categories: [
    'id', 'name', 'slug', 'description', 'sortOrder', 'active'
  ],
  Subscriptions: [
    'id', 'userId', 'userEmail', 'plan', 'status', 'provider', 'externalId',
    'aiLimit', 'aiUsed', 'periodStart', 'periodEnd', 'updatedAt'
  ],
  Payments: [
    'id', 'userId', 'userEmail', 'plan', 'amountCents', 'currency',
    'provider', 'externalRef', 'status', 'createdAt'
  ],
  AIUsage: [
    'id', 'userId', 'userEmail', 'action', 'model', 'category',
    'promptTokens', 'outputTokens', 'durationMs', 'status', 'createdAt'
  ],
  Enquiries: [
    'id', 'type', 'name', 'email', 'company', 'subject', 'message',
    'status', 'createdAt', 'updatedAt'
  ],
  AdminSettings: [
    'key', 'value', 'updatedAt', 'updatedBy'
  ],
  Analytics: [
    'id', 'pageId', 'slug', 'eventType', 'referrer', 'userAgentHash', 'createdAt'
  ]
};

var DEFAULT_CATEGORIES = [
  'Business Landing Pages',
  'SaaS Landing Pages',
  'Product Landing Pages',
  'App Landing Pages',
  'Real Estate Landing Pages',
  'Restaurant Landing Pages',
  'Educational Landing Pages',
  'Portfolio Landing Pages',
  'Agency Landing Pages',
  'E-commerce Landing Pages',
  'Personal Branding Landing Pages',
  'Event Landing Pages',
  'Lead Generation Landing Pages',
  'Coming Soon Pages'
];

var DEFAULT_PLANS = [
  {
    id: 'free',
    name: 'Free',
    audience: 'For solo exploration',
    monthlyPrice: 0,
    aiLimit: 3,
    maxProjects: 3,
    premiumTemplates: false,
    advancedExport: false,
    seoTools: false,
    customBranding: false,
    description: 'Try AI landing page generation and export clean HTML for personal launches.'
  },
  {
    id: 'pro',
    name: 'Pro',
    audience: 'For freelancers and startups',
    monthlyPrice: 29,
    aiLimit: 50,
    maxProjects: 25,
    premiumTemplates: true,
    advancedExport: true,
    seoTools: true,
    customBranding: true,
    description: 'Build multiple client and startup campaigns with premium templates and SEO tools.'
  },
  {
    id: 'business',
    name: 'Business',
    audience: 'For agencies and teams',
    monthlyPrice: 79,
    aiLimit: 250,
    maxProjects: 150,
    premiumTemplates: true,
    advancedExport: true,
    seoTools: true,
    customBranding: true,
    description: 'High-volume generation, multi-brand workspaces, and full customization controls.'
  }
];

var DEFAULT_SITE_SETTINGS = {
  site_name: 'Pageframe',
  support_email: 'support@pageframe.example',
  hero_headline: 'Create High-Converting Landing Pages with AI',
  hero_subheadline: 'Build stunning, professional and conversion-focused landing pages in minutes. No coding required.',
  announcement_text: '',
  allow_registrations: 'true'
};

/**
 * Run once manually from the Apps Script editor to initialize all 10 sheets.
 */
function setupDatabase() {
  var ss = getSpreadsheet_();
  var now = new Date().toISOString();

  Object.keys(SHEET_SCHEMAS).forEach(function (sheetName) {
    var headers = SHEET_SCHEMAS[sheetName];
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }
    var firstRow = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
    var hasHeaders = firstRow.some(function (cell) { return String(cell || '').trim() !== ''; });
    if (!hasHeaders) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    }
    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#0B1220');
    headerRange.setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
    if (sheet.getLastRow() === 1) {
      sheet.autoResizeColumns(1, headers.length);
    }
  });

  // Seed Categories if empty
  var catSheet = ss.getSheetByName('Categories');
  if (catSheet.getLastRow() <= 1) {
    var catRows = DEFAULT_CATEGORIES.map(function (name, idx) {
      return [
        'cat_' + (idx + 1),
        name,
        slugify_(name),
        'Templates and generated pages for ' + name.toLowerCase() + '.',
        idx + 1,
        'true'
      ];
    });
    catSheet.getRange(2, 1, catRows.length, SHEET_SCHEMAS.Categories.length).setValues(catRows);
  }

  // Seed default AdminSettings if empty
  var settingsSheet = ss.getSheetByName('AdminSettings');
  if (settingsSheet.getLastRow() <= 1) {
    var settingsRows = Object.keys(DEFAULT_SITE_SETTINGS).map(function (key) {
      return [key, String(DEFAULT_SITE_SETTINGS[key]), now, 'system'];
    });
    settingsRows.push(['pricing_plans_json', JSON.stringify(DEFAULT_PLANS), now, 'system']);
    settingsSheet.getRange(2, 1, settingsRows.length, SHEET_SCHEMAS.AdminSettings.length).setValues(settingsRows);
  }

  Logger.log('Pageframe database initialized with 10 sheets.');
  return { ok: true, sheets: Object.keys(SHEET_SCHEMAS) };
}

/**
 * Alias for setupDatabase().
 */
function initializeDatabase() {
  return setupDatabase();
}

function getSpreadsheet_() {
  var propId = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (propId && propId.trim() !== '') {
    return SpreadsheetApp.openById(propId.trim());
  }
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (!active) {
    throw new Error('No active spreadsheet found. Set SPREADSHEET_ID in Script Properties or bind this script to a Google Sheet.');
  }
  return active;
}

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function constantTimeEquals_(a, b) {
  var strA = String(a || '');
  var strB = String(b || '');
  var len = Math.max(strA.length, strB.length);
  var diff = strA.length ^ strB.length;
  for (var i = 0; i < len; i++) {
    var ca = i < strA.length ? strA.charCodeAt(i) : 0;
    var cb = i < strB.length ? strB.charCodeAt(i) : 0;
    diff |= ca ^ cb;
  }
  return diff === 0 && strA.length > 0;
}

function verifySecret_(providedSecret) {
  var expected = PropertiesService.getScriptProperties().getProperty('API_SECRET');
  if (!expected || expected.trim().length < 16) {
    return {
      ok: false,
      code: 'SECRET_NOT_CONFIGURED',
      error: 'API_SECRET (16+ characters) is not configured in Apps Script Project Settings -> Script Properties.'
    };
  }
  if (!constantTimeEquals_(providedSecret, expected.trim())) {
    return { ok: false, code: 'UNAUTHORIZED', error: 'Invalid API secret.' };
  }
  return { ok: true };
}

function sanitizeCell_(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  var str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function ensureSheet_(name) {
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    setupDatabase();
    sheet = ss.getSheetByName(name);
  }
  return sheet;
}

function readAllRows_(sheetName) {
  var sheet = ensureSheet_(sheetName);
  var lastRow = sheet.getLastRow();
  var headers = SHEET_SCHEMAS[sheetName];
  if (lastRow <= 1) return [];
  var values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  var rows = [];
  for (var i = 0; i < values.length; i++) {
    var row = values[i];
    if (String(row[0] || '').trim() === '') continue;
    var obj = { _rowIndex: i + 2 };
    for (var j = 0; j < headers.length; j++) {
      var val = row[j];
      obj[headers[j]] = val instanceof Date ? val.toISOString() : String(val === null || val === undefined ? '' : val);
    }
    rows.push(obj);
  }
  return rows;
}

function stripMeta_(obj) {
  if (!obj) return null;
  var copy = {};
  Object.keys(obj).forEach(function (k) {
    if (k !== '_rowIndex') copy[k] = obj[k];
  });
  return copy;
}

function appendRecord_(sheetName, record) {
  var sheet = ensureSheet_(sheetName);
  var headers = SHEET_SCHEMAS[sheetName];
  var row = headers.map(function (h) { return sanitizeCell_(record[h]); });
  var nextRow = Math.max(2, sheet.getLastRow() + 1);
  var range = sheet.getRange(nextRow, 1, 1, headers.length);
  range.setNumberFormat('@');
  range.setValues([row]);
  return record;
}

function updateRow_(sheetName, rowIndex, record) {
  var sheet = ensureSheet_(sheetName);
  var headers = SHEET_SCHEMAS[sheetName];
  var row = headers.map(function (h) { return sanitizeCell_(record[h]); });
  var range = sheet.getRange(rowIndex, 1, 1, headers.length);
  range.setNumberFormat('@');
  range.setValues([row]);
}

function deleteRow_(sheetName, rowIndex) {
  var sheet = ensureSheet_(sheetName);
  sheet.deleteRow(rowIndex);
}

function genId_(prefix) {
  return prefix + '_' + Utilities.getUuid().replace(/-/g, '').slice(0, 16);
}

function slugify_(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || ('page-' + Math.floor(Math.random() * 10000));
}

function getSettingsMap_() {
  var rows = readAllRows_('AdminSettings');
  var map = {};
  Object.keys(DEFAULT_SITE_SETTINGS).forEach(function (k) {
    map[k] = DEFAULT_SITE_SETTINGS[k];
  });
  rows.forEach(function (r) {
    map[r.key] = r.value;
  });
  return map;
}

function getPlans_() {
  var map = getSettingsMap_();
  try {
    var parsed = JSON.parse(map.pricing_plans_json || '[]');
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch (e) {}
  return DEFAULT_PLANS;
}

function setSetting_(key, value, updatedBy) {
  var rows = readAllRows_('AdminSettings');
  var now = new Date().toISOString();
  for (var i = 0; i < rows.length; i++) {
    if (rows[i].key === key) {
      updateRow_('AdminSettings', rows[i]._rowIndex, {
        key: key,
        value: String(value),
        updatedAt: now,
        updatedBy: updatedBy || 'admin'
      });
      return;
    }
  }
  appendRecord_('AdminSettings', {
    key: key,
    value: String(value),
    updatedAt: now,
    updatedBy: updatedBy || 'admin'
  });
}

function getMonthlyAiUsage_(userId) {
  var rows = readAllRows_('AIUsage');
  var now = new Date();
  var monthPrefix = now.toISOString().slice(0, 7);
  var count = 0;
  for (var i = 0; i < rows.length; i++) {
    if (rows[i].userId === userId && rows[i].status === 'success' && String(rows[i].createdAt).indexOf(monthPrefix) === 0) {
      count++;
    }
  }
  return count;
}

/**
 * Public read-only GET endpoint (no private records or secrets exposed).
 */
function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    var action = String(params.action || 'health');

    if (action === 'health') {
      return jsonResponse_({ ok: true, service: 'Pageframe Apps Script API', timestamp: new Date().toISOString() });
    }

    if (action === 'publicTemplates') {
      var templates = readAllRows_('Templates').map(stripMeta_);
      return jsonResponse_({ ok: true, data: templates });
    }

    if (action === 'publicSettings') {
      var settings = getSettingsMap_();
      return jsonResponse_({
        ok: true,
        data: {
          site_name: settings.site_name || DEFAULT_SITE_SETTINGS.site_name,
          hero_headline: settings.hero_headline || DEFAULT_SITE_SETTINGS.hero_headline,
          hero_subheadline: settings.hero_subheadline || DEFAULT_SITE_SETTINGS.hero_subheadline,
          announcement_text: settings.announcement_text || '',
          support_email: settings.support_email || '',
          plans: getPlans_()
        }
      });
    }

    if (action === 'publicPage') {
      var slug = String(params.slug || '').trim().toLowerCase();
      if (!/^[a-z0-9-]{2,80}$/.test(slug)) {
        return jsonResponse_({ ok: false, code: 'INVALID_SLUG', error: 'Invalid page slug.' });
      }
      var pages = readAllRows_('LandingPages');
      for (var i = 0; i < pages.length; i++) {
        if (pages[i].slug === slug && pages[i].status === 'published') {
          return jsonResponse_({ ok: true, data: stripMeta_(pages[i]) });
        }
      }
      return jsonResponse_({ ok: false, code: 'NOT_FOUND', error: 'Published page not found.' });
    }

    return jsonResponse_({ ok: false, code: 'UNKNOWN_ACTION', error: 'Use POST for authenticated API operations.' });
  } catch (err) {
    return jsonResponse_({ ok: false, code: 'SERVER_ERROR', error: String(err && err.message ? err.message : err) });
  }
}

/**
 * Authenticated POST endpoint for all backend operations.
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  var locked = false;
  try {
    var rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var body = JSON.parse(rawBody);
    var authCheck = verifySecret_(body.apiSecret);
    if (!authCheck.ok) {
      return jsonResponse_(authCheck);
    }

    var action = String(body.action || '');
    var payload = body.payload || {};

    var writeActions = {
      setupDatabase: true,
      createUser: true,
      updateUser: true,
      deleteUser: true,
      bootstrapAdmin: true,
      createPage: true,
      updatePage: true,
      deletePage: true,
      duplicatePage: true,
      recordAnalytics: true,
      createTemplate: true,
      updateTemplate: true,
      deleteTemplate: true,
      logAiUsage: true,
      createEnquiry: true,
      updateEnquiry: true,
      deleteEnquiry: true,
      upsertSubscription: true,
      updateSettings: true,
      updatePlans: true,
      recordPayment: true
    };

    if (writeActions[action]) {
      locked = lock.tryLock(15000);
      if (!locked) {
        return jsonResponse_({ ok: false, code: 'BUSY', error: 'Database is busy. Please retry in a moment.' });
      }
    }

    var result = dispatchAction_(action, payload);
    return jsonResponse_(result);
  } catch (err) {
    return jsonResponse_({ ok: false, code: 'SERVER_ERROR', error: String(err && err.message ? err.message : err) });
  } finally {
    if (locked) {
      try { lock.releaseLock(); } catch (e) {}
    }
  }
}

function dispatchAction_(action, payload) {
  var now = new Date().toISOString();

  switch (action) {
    case 'ping':
      return { ok: true, data: { status: 'connected', timestamp: now } };

    case 'setupDatabase':
      return setupDatabase();

    // ---- USERS ----
    case 'hasAdmin': {
      var users = readAllRows_('Users');
      var hasAdmin = users.some(function (u) { return u.role === 'admin' && u.status === 'active'; });
      return { ok: true, data: { hasAdmin: hasAdmin } };
    }

    case 'findUserByEmail': {
      var email = String(payload.email || '').trim().toLowerCase();
      var users = readAllRows_('Users');
      var found = null;
      for (var i = 0; i < users.length; i++) {
        if (String(users[i].email).toLowerCase() === email) {
          found = stripMeta_(users[i]);
          break;
        }
      }
      return { ok: true, data: found };
    }

    case 'findUserById': {
      var id = String(payload.id || '');
      var users = readAllRows_('Users');
      var found = null;
      for (var i = 0; i < users.length; i++) {
        if (users[i].id === id) {
          found = stripMeta_(users[i]);
          break;
        }
      }
      return { ok: true, data: found };
    }

    case 'createUser': {
      var settings = getSettingsMap_();
      if (settings.allow_registrations === 'false' && !payload.bypassRegistrationLock) {
        return { ok: false, code: 'REGISTRATIONS_DISABLED', error: 'New account registrations are currently paused.' };
      }
      var email = String(payload.email || '').trim().toLowerCase();
      var name = String(payload.name || '').trim().slice(0, 120);
      if (!email || !name || !payload.passwordHash) {
        return { ok: false, code: 'VALIDATION_ERROR', error: 'Email, name, and passwordHash are required.' };
      }
      var existing = readAllRows_('Users').some(function (u) { return String(u.email).toLowerCase() === email; });
      if (existing) {
        return { ok: false, code: 'EMAIL_EXISTS', error: 'An account with this email already exists.' };
      }
      var role = payload.role === 'admin' ? 'admin' : 'user';
      var plan = String(payload.plan || 'free');
      var user = {
        id: genId_('usr'),
        email: email,
        name: name,
        company: String(payload.company || '').trim().slice(0, 120),
        avatarUrl: String(payload.avatarUrl || ''),
        passwordHash: String(payload.passwordHash),
        role: role,
        status: 'active',
        plan: plan,
        tokenVersion: '1',
        resetTokenHash: '',
        resetTokenExpiresAt: '',
        createdAt: now,
        updatedAt: now,
        lastLoginAt: now
      };
      appendRecord_('Users', user);

      var plans = getPlans_();
      var planObj = plans.filter(function (p) { return p.id === plan; })[0] || DEFAULT_PLANS[0];
      appendRecord_('Subscriptions', {
        id: genId_('sub'),
        userId: user.id,
        userEmail: user.email,
        plan: plan,
        status: 'active',
        provider: 'none',
        externalId: '',
        aiLimit: String(planObj.aiLimit || 3),
        aiUsed: '0',
        periodStart: now,
        periodEnd: '',
        updatedAt: now
      });

      return { ok: true, data: user };
    }

    case 'bootstrapAdmin': {
      var users = readAllRows_('Users');
      var adminExists = users.some(function (u) { return u.role === 'admin' && u.status === 'active'; });
      if (adminExists && !payload.forceEnvOverride) {
        return { ok: false, code: 'ADMIN_ALREADY_EXISTS', error: 'An administrator account is already configured.' };
      }
      var email = String(payload.email || '').trim().toLowerCase();
      var name = String(payload.name || 'Workspace Admin').trim().slice(0, 120);
      var existingRow = null;
      for (var i = 0; i < users.length; i++) {
        if (String(users[i].email).toLowerCase() === email) {
          existingRow = users[i];
          break;
        }
      }
      if (existingRow) {
        existingRow.role = 'admin';
        existingRow.status = 'active';
        if (payload.passwordHash) existingRow.passwordHash = String(payload.passwordHash);
        existingRow.updatedAt = now;
        updateRow_('Users', existingRow._rowIndex, existingRow);
        return { ok: true, data: stripMeta_(existingRow) };
      }
      var adminUser = {
        id: genId_('usr'),
        email: email,
        name: name,
        company: String(payload.company || 'Pageframe').slice(0, 120),
        avatarUrl: String(payload.avatarUrl || ''),
        passwordHash: String(payload.passwordHash || ''),
        role: 'admin',
        status: 'active',
        plan: 'business',
        tokenVersion: '1',
        resetTokenHash: '',
        resetTokenExpiresAt: '',
        createdAt: now,
        updatedAt: now,
        lastLoginAt: now
      };
      appendRecord_('Users', adminUser);
      appendRecord_('Subscriptions', {
        id: genId_('sub'),
        userId: adminUser.id,
        userEmail: adminUser.email,
        plan: 'business',
        status: 'active',
        provider: 'admin_assigned',
        externalId: '',
        aiLimit: '250',
        aiUsed: '0',
        periodStart: now,
        periodEnd: '',
        updatedAt: now
      });
      return { ok: true, data: adminUser };
    }

    case 'updateUser': {
      var id = String(payload.id || '');
      var users = readAllRows_('Users');
      for (var i = 0; i < users.length; i++) {
        if (users[i].id === id) {
          var u = users[i];
          var allowed = ['name', 'company', 'avatarUrl', 'passwordHash', 'role', 'status', 'plan', 'tokenVersion', 'resetTokenHash', 'resetTokenExpiresAt', 'lastLoginAt'];
          allowed.forEach(function (field) {
            if (payload.updates && payload.updates[field] !== undefined) {
              u[field] = String(payload.updates[field]);
            }
          });
          u.updatedAt = now;
          updateRow_('Users', u._rowIndex, u);
          return { ok: true, data: stripMeta_(u) };
        }
      }
      return { ok: false, code: 'NOT_FOUND', error: 'User not found.' };
    }

    case 'deleteUser': {
      var id = String(payload.id || '');
      var users = readAllRows_('Users');
      for (var i = 0; i < users.length; i++) {
        if (users[i].id === id) {
          deleteRow_('Users', users[i]._rowIndex);
          return { ok: true, data: { deleted: true } };
        }
      }
      return { ok: false, code: 'NOT_FOUND', error: 'User not found.' };
    }

    case 'listUsers': {
      var q = String(payload.search || '').trim().toLowerCase();
      var roleFilter = String(payload.role || '').trim();
      var users = readAllRows_('Users').map(function (u) {
        var clean = stripMeta_(u);
        delete clean.passwordHash;
        delete clean.resetTokenHash;
        return clean;
      }).filter(function (u) {
        if (roleFilter && u.role !== roleFilter) return false;
        if (q && u.email.toLowerCase().indexOf(q) === -1 && u.name.toLowerCase().indexOf(q) === -1 && u.company.toLowerCase().indexOf(q) === -1) return false;
        return true;
      });
      return { ok: true, data: users };
    }

    // ---- LANDING PAGES ----
    case 'listPages': {
      var userId = String(payload.userId || '');
      var all = payload.all === true;
      var status = String(payload.status || '');
      var search = String(payload.search || '').trim().toLowerCase();
      var pages = readAllRows_('LandingPages').map(stripMeta_).filter(function (p) {
        if (!all && p.userId !== userId) return false;
        if (status && p.status !== status) return false;
        if (search && p.title.toLowerCase().indexOf(search) === -1 && p.category.toLowerCase().indexOf(search) === -1 && p.slug.toLowerCase().indexOf(search) === -1) return false;
        return true;
      });
      pages.sort(function (a, b) { return String(b.updatedAt).localeCompare(String(a.updatedAt)); });
      return { ok: true, data: pages };
    }

    case 'getPage': {
      var id = String(payload.id || '');
      var pages = readAllRows_('LandingPages');
      for (var i = 0; i < pages.length; i++) {
        if (pages[i].id === id) {
          return { ok: true, data: stripMeta_(pages[i]) };
        }
      }
      return { ok: false, code: 'NOT_FOUND', error: 'Landing page not found.' };
    }

    case 'getPublishedBySlug': {
      var slug = String(payload.slug || '').trim().toLowerCase();
      var pages = readAllRows_('LandingPages');
      for (var i = 0; i < pages.length; i++) {
        if (pages[i].slug === slug && pages[i].status === 'published') {
          return { ok: true, data: stripMeta_(pages[i]) };
        }
      }
      return { ok: false, code: 'NOT_FOUND', error: 'Published page not found.' };
    }

    case 'createPage': {
      var userId = String(payload.userId || '');
      var title = String(payload.title || 'Untitled Landing Page').trim().slice(0, 140);
      var pages = readAllRows_('LandingPages');
      var baseSlug = slugify_(payload.slug || title);
      var slug = baseSlug;
      var suffix = 2;
      while (pages.some(function (p) { return p.slug === slug; })) {
        slug = baseSlug.slice(0, 56) + '-' + suffix;
        suffix++;
      }
      var page = {
        id: genId_('pg'),
        userId: userId,
        title: title,
        slug: slug,
        category: String(payload.category || 'Business Landing Pages'),
        status: 'draft',
        templateId: String(payload.templateId || ''),
        layoutVariant: String(payload.layoutVariant || 'split-right'),
        themeJson: typeof payload.themeJson === 'string' ? payload.themeJson : JSON.stringify(payload.theme || {}),
        seoJson: typeof payload.seoJson === 'string' ? payload.seoJson : JSON.stringify(payload.seo || {}),
        sectionsJson: typeof payload.sectionsJson === 'string' ? payload.sectionsJson : JSON.stringify(payload.sections || []),
        viewCount: '0',
        publishedUrl: '',
        publishedAt: '',
        createdAt: now,
        updatedAt: now
      };
      appendRecord_('LandingPages', page);
      return { ok: true, data: page };
    }

    case 'updatePage': {
      var id = String(payload.id || '');
      var pages = readAllRows_('LandingPages');
      for (var i = 0; i < pages.length; i++) {
        if (pages[i].id === id) {
          var p = pages[i];
          var updates = payload.updates || {};
          if (updates.slug !== undefined) {
            var nextSlug = slugify_(updates.slug);
            var clash = pages.some(function (other) { return other.id !== id && other.slug === nextSlug; });
            if (clash) {
              return { ok: false, code: 'SLUG_EXISTS', error: 'That URL slug is already used by another page.' };
            }
            p.slug = nextSlug;
          }
          var fields = ['title', 'category', 'status', 'templateId', 'layoutVariant', 'themeJson', 'seoJson', 'sectionsJson', 'publishedUrl', 'publishedAt'];
          fields.forEach(function (f) {
            if (updates[f] !== undefined) p[f] = String(updates[f]);
          });
          p.updatedAt = now;
          updateRow_('LandingPages', p._rowIndex, p);
          return { ok: true, data: stripMeta_(p) };
        }
      }
      return { ok: false, code: 'NOT_FOUND', error: 'Landing page not found.' };
    }

    case 'deletePage': {
      var id = String(payload.id || '');
      var pages = readAllRows_('LandingPages');
      for (var i = 0; i < pages.length; i++) {
        if (pages[i].id === id) {
          deleteRow_('LandingPages', pages[i]._rowIndex);
          return { ok: true, data: { deleted: true } };
        }
      }
      return { ok: false, code: 'NOT_FOUND', error: 'Landing page not found.' };
    }

    case 'duplicatePage': {
      var id = String(payload.id || '');
      var userId = String(payload.userId || '');
      var pages = readAllRows_('LandingPages');
      var source = null;
      for (var i = 0; i < pages.length; i++) {
        if (pages[i].id === id) { source = pages[i]; break; }
      }
      if (!source) return { ok: false, code: 'NOT_FOUND', error: 'Landing page not found.' };
      var baseSlug = slugify_(source.slug + '-copy');
      var slug = baseSlug;
      var n = 2;
      while (pages.some(function (p) { return p.slug === slug; })) {
        slug = baseSlug.slice(0, 56) + '-' + n++;
      }
      var copy = {
        id: genId_('pg'),
        userId: userId || source.userId,
        title: (source.title + ' (Copy)').slice(0, 140),
        slug: slug,
        category: source.category,
        status: 'draft',
        templateId: source.templateId,
        layoutVariant: source.layoutVariant,
        themeJson: source.themeJson,
        seoJson: source.seoJson,
        sectionsJson: source.sectionsJson,
        viewCount: '0',
        publishedUrl: '',
        publishedAt: '',
        createdAt: now,
        updatedAt: now
      };
      appendRecord_('LandingPages', copy);
      return { ok: true, data: copy };
    }

    case 'recordAnalytics': {
      var pageId = String(payload.pageId || '');
      var slug = String(payload.slug || '');
      appendRecord_('Analytics', {
        id: genId_('evt'),
        pageId: pageId,
        slug: slug,
        eventType: String(payload.eventType || 'pageview'),
        referrer: String(payload.referrer || '').slice(0, 300),
        userAgentHash: String(payload.userAgentHash || '').slice(0, 64),
        createdAt: now
      });
      var pages = readAllRows_('LandingPages');
      for (var i = 0; i < pages.length; i++) {
        if (pages[i].id === pageId) {
          pages[i].viewCount = String((parseInt(pages[i].viewCount || '0', 10) || 0) + 1);
          updateRow_('LandingPages', pages[i]._rowIndex, pages[i]);
          break;
        }
      }
      return { ok: true, data: { recorded: true } };
    }

    // ---- TEMPLATES ----
    case 'listTemplates': {
      var templates = readAllRows_('Templates').map(stripMeta_);
      return { ok: true, data: templates };
    }

    case 'createTemplate': {
      var tpl = {
        id: genId_('tpl'),
        name: String(payload.name || '').trim().slice(0, 120),
        category: String(payload.category || 'Business Landing Pages'),
        description: String(payload.description || '').trim().slice(0, 400),
        tier: payload.tier === 'premium' ? 'premium' : 'free',
        featured: payload.featured ? 'true' : 'false',
        layoutVariant: String(payload.layoutVariant || 'split-right'),
        previewScene: String(payload.previewScene || 'saas'),
        themeJson: typeof payload.themeJson === 'string' ? payload.themeJson : JSON.stringify(payload.theme || {}),
        seoJson: typeof payload.seoJson === 'string' ? payload.seoJson : JSON.stringify(payload.seo || {}),
        sectionsJson: typeof payload.sectionsJson === 'string' ? payload.sectionsJson : JSON.stringify(payload.sections || []),
        createdBy: String(payload.createdBy || 'admin'),
        createdAt: now,
        updatedAt: now
      };
      if (!tpl.name) return { ok: false, code: 'VALIDATION_ERROR', error: 'Template name is required.' };
      appendRecord_('Templates', tpl);
      return { ok: true, data: tpl };
    }

    case 'updateTemplate': {
      var id = String(payload.id || '');
      var rows = readAllRows_('Templates');
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].id === id) {
          var t = rows[i];
          var u = payload.updates || {};
          ['name', 'category', 'description', 'tier', 'layoutVariant', 'previewScene', 'themeJson', 'seoJson', 'sectionsJson'].forEach(function (f) {
            if (u[f] !== undefined) t[f] = String(u[f]);
          });
          if (u.featured !== undefined) t.featured = u.featured ? 'true' : 'false';
          t.updatedAt = now;
          updateRow_('Templates', t._rowIndex, t);
          return { ok: true, data: stripMeta_(t) };
        }
      }
      return { ok: false, code: 'NOT_FOUND', error: 'Template not found.' };
    }

    case 'deleteTemplate': {
      var id = String(payload.id || '');
      var rows = readAllRows_('Templates');
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].id === id) {
          deleteRow_('Templates', rows[i]._rowIndex);
          return { ok: true, data: { deleted: true } };
        }
      }
      return { ok: false, code: 'NOT_FOUND', error: 'Template not found.' };
    }

    // ---- AI USAGE & QUOTA ----
    case 'getUserQuota': {
      var userId = String(payload.userId || '');
      var subs = readAllRows_('Subscriptions');
      var sub = null;
      for (var i = 0; i < subs.length; i++) {
        if (subs[i].userId === userId) { sub = stripMeta_(subs[i]); break; }
      }
      var used = getMonthlyAiUsage_(userId);
      var limit = sub ? (parseInt(sub.aiLimit || '3', 10) || 3) : 3;
      return { ok: true, data: { used: used, limit: limit, plan: sub ? sub.plan : 'free', subscription: sub } };
    }

    case 'logAiUsage': {
      var rec = {
        id: genId_('ai'),
        userId: String(payload.userId || ''),
        userEmail: String(payload.userEmail || ''),
        action: String(payload.aiAction || 'generate-page'),
        model: String(payload.model || 'gemini-4-hydrogen'),
        category: String(payload.category || ''),
        promptTokens: String(payload.promptTokens || 0),
        outputTokens: String(payload.outputTokens || 0),
        durationMs: String(payload.durationMs || 0),
        status: String(payload.status || 'success'),
        createdAt: now
      };
      appendRecord_('AIUsage', rec);
      if (rec.userId && rec.status === 'success') {
        var subs = readAllRows_('Subscriptions');
        for (var i = 0; i < subs.length; i++) {
          if (subs[i].userId === rec.userId) {
            subs[i].aiUsed = String(getMonthlyAiUsage_(rec.userId));
            subs[i].updatedAt = now;
            updateRow_('Subscriptions', subs[i]._rowIndex, subs[i]);
            break;
          }
        }
      }
      return { ok: true, data: rec };
    }

    case 'listAiUsage': {
      var rows = readAllRows_('AIUsage').map(stripMeta_);
      rows.sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
      return { ok: true, data: rows.slice(0, 500) };
    }

    // ---- ENQUIRIES ----
    case 'createEnquiry': {
      var rec = {
        id: genId_('enq'),
        type: String(payload.type || 'contact'),
        name: String(payload.name || '').trim().slice(0, 120),
        email: String(payload.email || '').trim().toLowerCase().slice(0, 180),
        company: String(payload.company || '').trim().slice(0, 120),
        subject: String(payload.subject || '').trim().slice(0, 180),
        message: String(payload.message || '').trim().slice(0, 4000),
        status: 'new',
        createdAt: now,
        updatedAt: now
      };
      if (!rec.email) return { ok: false, code: 'VALIDATION_ERROR', error: 'Email is required.' };
      appendRecord_('Enquiries', rec);
      return { ok: true, data: rec };
    }

    case 'listEnquiries': {
      var rows = readAllRows_('Enquiries').map(stripMeta_);
      rows.sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
      return { ok: true, data: rows };
    }

    case 'updateEnquiry': {
      var id = String(payload.id || '');
      var rows = readAllRows_('Enquiries');
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].id === id) {
          rows[i].status = String(payload.status || rows[i].status);
          rows[i].updatedAt = now;
          updateRow_('Enquiries', rows[i]._rowIndex, rows[i]);
          return { ok: true, data: stripMeta_(rows[i]) };
        }
      }
      return { ok: false, code: 'NOT_FOUND', error: 'Enquiry not found.' };
    }

    case 'deleteEnquiry': {
      var id = String(payload.id || '');
      var rows = readAllRows_('Enquiries');
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].id === id) {
          deleteRow_('Enquiries', rows[i]._rowIndex);
          return { ok: true, data: { deleted: true } };
        }
      }
      return { ok: false, code: 'NOT_FOUND', error: 'Enquiry not found.' };
    }

    // ---- SUBSCRIPTIONS, SETTINGS, PLANS ----
    case 'listSubscriptions': {
      return { ok: true, data: readAllRows_('Subscriptions').map(stripMeta_) };
    }

    case 'upsertSubscription': {
      var userId = String(payload.userId || '');
      var plan = String(payload.plan || 'free');
      var plans = getPlans_();
      var planObj = plans.filter(function (p) { return p.id === plan; })[0] || DEFAULT_PLANS[0];
      var subs = readAllRows_('Subscriptions');
      var updated = null;
      for (var i = 0; i < subs.length; i++) {
        if (subs[i].userId === userId) {
          subs[i].plan = plan;
          subs[i].status = String(payload.status || 'active');
          subs[i].provider = String(payload.provider || subs[i].provider || 'admin_assigned');
          subs[i].aiLimit = String(payload.aiLimit !== undefined ? payload.aiLimit : planObj.aiLimit);
          subs[i].updatedAt = now;
          updateRow_('Subscriptions', subs[i]._rowIndex, subs[i]);
          updated = stripMeta_(subs[i]);
          break;
        }
      }
      if (!updated) {
        updated = {
          id: genId_('sub'),
          userId: userId,
          userEmail: String(payload.userEmail || ''),
          plan: plan,
          status: String(payload.status || 'active'),
          provider: String(payload.provider || 'admin_assigned'),
          externalId: String(payload.externalId || ''),
          aiLimit: String(planObj.aiLimit),
          aiUsed: String(getMonthlyAiUsage_(userId)),
          periodStart: now,
          periodEnd: '',
          updatedAt: now
        };
        appendRecord_('Subscriptions', updated);
      }
      // Keep user's plan column aligned
      var users = readAllRows_('Users');
      for (var j = 0; j < users.length; j++) {
        if (users[j].id === userId) {
          users[j].plan = plan;
          users[j].updatedAt = now;
          updateRow_('Users', users[j]._rowIndex, users[j]);
          break;
        }
      }
      return { ok: true, data: updated };
    }

    case 'getSettings': {
      var map = getSettingsMap_();
      return { ok: true, data: { settings: map, plans: getPlans_() } };
    }

    case 'updateSettings': {
      var entries = payload.settings || {};
      var actor = String(payload.updatedBy || 'admin');
      Object.keys(entries).forEach(function (k) {
        setSetting_(k, entries[k], actor);
      });
      return { ok: true, data: getSettingsMap_() };
    }

    case 'updatePlans': {
      var plans = payload.plans;
      if (!Array.isArray(plans) || plans.length === 0) {
        return { ok: false, code: 'VALIDATION_ERROR', error: 'Plans must be a non-empty array.' };
      }
      setSetting_('pricing_plans_json', JSON.stringify(plans), String(payload.updatedBy || 'admin'));
      return { ok: true, data: plans };
    }

    case 'recordPayment': {
      var pay = {
        id: genId_('pay'),
        userId: String(payload.userId || ''),
        userEmail: String(payload.userEmail || ''),
        plan: String(payload.plan || ''),
        amountCents: String(payload.amountCents || 0),
        currency: String(payload.currency || 'USD'),
        provider: String(payload.provider || ''),
        externalRef: String(payload.externalRef || ''),
        status: String(payload.status || 'pending'),
        createdAt: now
      };
      appendRecord_('Payments', pay);
      return { ok: true, data: pay };
    }

    case 'adminOverview': {
      var users = readAllRows_('Users');
      var pages = readAllRows_('LandingPages');
      var templates = readAllRows_('Templates');
      var aiUsage = readAllRows_('AIUsage');
      var enquiries = readAllRows_('Enquiries');
      var subs = readAllRows_('Subscriptions');
      var analytics = readAllRows_('Analytics');
      return {
        ok: true,
        data: {
          stats: {
            totalUsers: users.length,
            activeUsers: users.filter(function (u) { return u.status === 'active'; }).length,
            totalPages: pages.length,
            publishedPages: pages.filter(function (p) { return p.status === 'published'; }).length,
            draftPages: pages.filter(function (p) { return p.status !== 'published'; }).length,
            customTemplates: templates.length,
            totalAiCalls: aiUsage.length,
            openEnquiries: enquiries.filter(function (e) { return e.status === 'new'; }).length,
            totalViews: analytics.length,
            paidSubscriptions: subs.filter(function (s) { return s.plan !== 'free' && s.status === 'active'; }).length
          }
        }
      };
    }

    default:
      return { ok: false, code: 'UNKNOWN_ACTION', error: 'Unknown action: ' + action };
  }
}
