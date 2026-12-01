const examples = {
  rfq: {
    subject: 'Quote request for machined housings',
    message: 'We need 80 aluminum housings for a pilot build. Can you outline your quote process and what you need from our team?',
    route: 'Industrial sourcing / RFQ',
    missing: 'Drawing revision, alloy, tolerances, inspection requirements, delivery window',
    draft: 'Thanks for reaching out about the aluminum housings. To scope the request, could you confirm the alloy, drawing revision, inspection requirements, and target delivery window? We can then agree on a secure way to review the drawings.'
  },
  repair: {
    subject: 'Mobile contact page problem',
    message: 'Our contact button is hidden on some phones and the menu overlaps the page. We need a small repair before our next event.',
    route: 'Website creation and repair',
    missing: 'Public page URL, device/browser examples, event date',
    draft: 'Thanks for the details. Could you share the public page URL, an affected device or browser, and your event date? We can use that to reproduce the issue and propose a bounded repair.'
  },
  automation: {
    subject: 'Triage incoming operations requests',
    message: 'Our operations team sorts a shared inbox by hand. We would like to try categorizing requests before assigning them to a teammate.',
    route: 'AI implementation and business automation',
    missing: 'Request categories, reviewer, examples approved for a sandbox test',
    draft: 'Thanks for describing the workflow. Could you outline the categories you use, who should review suggested routing, and whether you can provide synthetic examples? That would let us scope a small trial.'
  }
};

const byId = (id) => document.getElementById(id);
const scenario = byId('scenario');
const draft = byId('draft');
const stage = byId('stage');
const approve = byId('approve');
const status = byId('workflow-status');
let approvedDraft = '';

function clearApproval() {
  approvedDraft = '';
  stage.disabled = true;
  byId('outbox').hidden = true;
  byId('staged-message').textContent = '';
}

function selectScenario() {
  const example = examples[scenario.value];
  clearApproval();
  byId('subject').textContent = example.subject;
  byId('message').textContent = example.message;
  draft.value = '';
  byId('review-tools').hidden = true;
  status.textContent = 'Generate a suggestion to begin.';
}

scenario.addEventListener('change', selectScenario);
byId('generate').addEventListener('click', () => {
  const example = examples[scenario.value];
  clearApproval();
  byId('route').textContent = example.route;
  byId('missing').textContent = example.missing;
  draft.value = example.draft;
  approve.disabled = false;
  byId('review-tools').hidden = false;
  status.textContent = 'Suggestion ready. Review the details and response before approval.';
});

draft.addEventListener('input', () => {
  clearApproval();
  approve.disabled = !draft.value.trim();
  status.textContent = 'Draft edited. Human approval is required.';
});

byId('request-changes').addEventListener('click', () => {
  clearApproval();
  approve.disabled = true;
  status.textContent = 'Changes requested. Edit the response before approving it.';
  draft.focus();
});

approve.addEventListener('click', () => {
  if (!draft.value.trim()) return;
  approvedDraft = draft.value;
  stage.disabled = false;
  status.textContent = 'Approved by reviewer. The draft can now be staged locally.';
});

stage.addEventListener('click', () => {
  if (!approvedDraft || draft.value !== approvedDraft) return;
  byId('staged-message').textContent = approvedDraft;
  byId('outbox').hidden = false;
  stage.disabled = true;
  status.textContent = 'Staged in the simulated outbox. No message was sent.';
});

selectScenario();
scenario.disabled = false;
byId('generate').disabled = false;
