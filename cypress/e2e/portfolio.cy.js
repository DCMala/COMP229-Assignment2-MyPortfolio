// AI-assisted tests; execute against the real Express API and isolated MongoDB.
describe('MyPortfolio release', () => {
  it('captures the actual component unit test report', () => {
    cy.visit('/evidence/unit.html'); cy.contains('13 passed').should('be.visible');
    cy.screenshot('00-unit-test-results',{capture:'fullPage'});
  });
  it('captures actual before and after performance results', () => {
    cy.visit('/evidence/performance.html'); cy.contains('MyPortfolio performance comparison').should('be.visible');
    cy.screenshot('00-performance-comparison',{capture:'fullPage'});
  });
  it('navigates all public pages and downloads the resume', () => {
    cy.visit('/'); cy.contains('Welcome to My Portfolio').should('be.visible');
    for (const [label, heading] of [['About Me','About Me'], ['Projects','Projects'], ['Education','Education & Qualifications'], ['Services','Services'], ['Contact Me','Contact Me']]) {
      cy.get('nav').contains(label).click(); cy.get('main h2').should('contain',heading);
      cy.get('[role="alert"]').should('not.exist');
    }
    cy.visit('/about'); cy.request('/Dylan-Malala-Resume.pdf').its('headers.content-type').should('include','application/pdf');
    cy.get('img').should('have.prop','naturalWidth').and('be.gt',0);
    cy.screenshot('01-public-pages',{capture:'viewport'});
  });
  it('registers a read-only user, signs in, restores session, and signs out', () => {
    const email = `cypress-${Date.now()}@example.test`;
    cy.visit('/signup'); cy.get('[name="name"]').type('Cypress User');
    cy.get('[name="email"]').type(email); cy.get('[name="password"]').type('TestPassword123!',{log:false});
    cy.get('form').contains('button','Sign up').click(); cy.contains('Account created.').should('be.visible');
    cy.get('[name="email"]').type(email); cy.get('[name="password"]').type('TestPassword123!',{log:false});
    cy.get('form').contains('button','Sign in').click(); cy.contains('User access').should('be.visible');
    cy.contains('button','Add project').should('not.exist'); cy.reload(); cy.contains('User access').should('be.visible');
    cy.screenshot('02-user-session',{capture:'viewport'});
    cy.contains('button','Sign out').click(); cy.get('.account').contains('Sign in').should('be.visible');
    cy.visit('/contact'); cy.contains('to view contact records').should('be.visible');
  });
  it('rejects incorrect credentials with a clear message', () => {
    cy.visit('/signin'); cy.get('[name="email"]').type('missing@example.test');
    cy.get('[name="password"]').type('WrongPassword123!',{log:false}); cy.get('form button').click();
    cy.get('[role="alert"]').should('be.visible'); cy.url().should('include','/signin');
    cy.screenshot('03-invalid-login',{capture:'viewport'});
  });
  it('admin creates, edits, persists and deletes a project through the UI', () => {
    cy.visit('/signin'); cy.get('[name="email"]').type(Cypress.env('ADMIN_EMAIL'));
    cy.get('[name="password"]').type(Cypress.env('ADMIN_PASSWORD'),{log:false}); cy.get('form button').click();
    cy.contains('Admin access').should('be.visible'); cy.contains('button','Add project').click();
    const title = `Cypress project ${Date.now()}`;
    for (const [name,value] of Object.entries({title,firstname:'Test',lastname:'Admin',email:'test@example.test',completion:'2026-12-02',description:'Browser to API to MongoDB verification.'})) {
      cy.get(`form [name="${name}"]`).type(value);
    }
    cy.contains('button','Save project').click(); cy.contains('Project created.').should('be.visible');
    cy.reload(); cy.contains('article',title).as('record');
    cy.get('@record').contains('button','Edit').click(); cy.get('form [name="title"]').clear().type(title+' updated');
    cy.contains('button','Save project').click(); cy.contains('Project updated.').should('be.visible');
    cy.screenshot('04-admin-project',{capture:'viewport'});
    cy.on('window:confirm',()=>true); cy.contains('article',title+' updated').contains('button','Delete').click();
    cy.contains('Project deleted.').should('be.visible'); cy.contains('article',title).should('not.exist');
    cy.contains('button','Sign out').click();
  });
  it('uses a responsive layout and an accessible not-found page', () => {
    cy.viewport(390,844); cy.visit('/'); cy.get('nav').contains('Projects').click();
    cy.contains('Inventory Management Application').should('be.visible');
    cy.document().then(doc=>expect(doc.documentElement.scrollWidth).to.be.at.most(390));
    cy.screenshot('05-mobile',{capture:'viewport'});
    cy.visit('/missing-page'); cy.contains('Page not found').should('be.visible');
  });
});
