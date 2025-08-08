// === Add Attendee Dynamically ===
function addAttendee() {
  const list = document.getElementById('attendee-list');
  const div = document.createElement('div');
  div.className = 'form-section attendee';
  div.innerHTML = `
    <input name="attendeeName[]" placeholder="Name" required />
    <input name="attendeePosition[]" placeholder="Position" required />
    <select name="attendeeDepartment[]" required>
      <option value="">-- Department --</option>
      <option>HR</option><option>FIN</option><option>PCD</option>
      <option>BHT</option><option>AHT</option><option>ASSY</option>
      <option>APW</option><option>QCQR</option><option>PUR</option><option>PED</option>
    </select>
    <button type="button" onclick="removeAttendee(this)" style="background-color: #dc3545; color: white; border: none; padding: 8px; border-radius: 5px; margin-left: 10px;">
      Remove
    </button>
  `;
  list.appendChild(div);
}

function removeAttendee(button) {
  button.parentElement.remove();
}

// === Department to FormSubmit Mapping ===
const departmentFormSubmitKeys = {
  HR: '3c25d6171b8a391a4a5cd908a64b38c6',
  FIN: 'your-fin-code',
  PCD: 'your-pcd-code',
  BHT: 'your-bht-code',
  AHT: 'your-aht-code',
  ASSY: 'your-assy-code',
  APW: 'your-apw-code',
  QCQR: 'your-qcqr-code',
  PUR: 'your-pur-code',
  PED: 'your-ped-code'
};

// === Handle Form Submission ===
function handleSubmit(event) {
  event.preventDefault();

  const form = document.getElementById('trainingForm');
  const formData = new FormData(form);

  const submissionID = Date.now().toString();
  const submission = {
    id: submissionID,
    data: {},
    attendees: []
  };

  // Extract main fields
  const fields = [
    'employeeName', 'position', 'department',
    'trainingType', 'courseTitle', 'datetime', 'venue',
    'purpose', 'cost', 'requestedBy', 'notedBy',
    'contract', 'budget', 'remarks'
  ];

  fields.forEach(field => {
    submission.data[field] = formData.get(field)?.trim() || '';
  });

  // Collect Attendees
  const names = formData.getAll('attendeeName[]');
  const positions = formData.getAll('attendeePosition[]');
  const departments = formData.getAll('attendeeDepartment[]');

  for (let i = 0; i < names.length; i++) {
    const name = names[i]?.trim();
    if (name) {
      submission.attendees.push({
        name,
        position: positions[i]?.trim() || '',
        department: departments[i]?.trim() || ''
      });
    }
  }

  // === Validations ===

  const nameFields = ['employeeName', 'requestedBy', 'notedBy'];
  for (const field of nameFields) {
    const value = formData.get(field);
    if (!/^[A-Za-z\s]+$/.test(value)) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid Input',
        text: `Name fields must contain only letters and spaces.`,
      });
      return;
    }
  }

  for (let name of names) {
    if (!/^[A-Za-z\s]+$/.test(name.trim())) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid Attendee Name',
        text: 'Attendee names must contain only letters and spaces.',
      });
      return;
    }
  }

  const selectedDate = new Date(formData.get('datetime'));
  if (selectedDate <= new Date()) {
    Swal.fire({
      icon: 'error',
      title: 'Invalid Date',
      text: 'The training event date must be in the future.',
    });
    return;
  }

  // === Confirmation Prompt ===
  Swal.fire({
    title: 'Confirm Submission',
    text: 'Are you sure you want to submit this training request?',
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Yes, submit it',
    cancelButtonText: 'Cancel'
  }).then(result => {
    if (!result.isConfirmed) return;

    // === Submit to backend ===
    fetch('/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(submission)
    })
    .then(res => res.json())
    .then(result => {
      // === Email Notification ===
      const department = submission.data.department;
      const formSubmitKey = departmentFormSubmitKeys[department];

      if (!formSubmitKey) {
        Swal.fire({
          icon: 'error',
          title: 'No Email Setup',
          text: `No FormSubmit email configured for ${department}`,
        });
        return;
      }

      const approvalLink = `${window.location.origin}/approval.html?id=${submissionID}`;
      const emailForm = document.createElement('form');
      emailForm.action = `https://formsubmit.co/${formSubmitKey}`;
      emailForm.method = 'POST';
      emailForm.style.display = 'none';

      const emailFields = {
        _subject: 'Training Request Form Submission',
        _captcha: 'false',
        message: `A training request needs your approval:\n${approvalLink}`
      };

      for (const [name, value] of Object.entries(emailFields)) {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = name;
        input.value = value;
        emailForm.appendChild(input);
      }

      document.body.appendChild(emailForm);
      emailForm.submit();

      Swal.fire({
        icon: 'success',
        title: 'Submission Successful',
        text: result.message || 'Your form has been submitted successfully.',
        timer: 2000,
        showConfirmButton: false,
        willClose: () => form.reset()
      });
    })
    .catch(err => {
      console.error('Submission error:', err);
      Swal.fire({
        icon: 'error',
        title: 'Submission Failed',
        text: 'Something went wrong. Please try again.',
      });
    });
  });
}
