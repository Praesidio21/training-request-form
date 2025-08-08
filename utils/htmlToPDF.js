const fs = require('fs');
const path = require('path');
const logoPath = path.resolve('public/images/logo.png');
const base64String = fs.readFileSync(logoPath, { encoding: 'base64' });

function renderApprovalHtml(submission) {
    const css = fs.readFileSync(path.join(__dirname, '../public/approval.css'), 'utf8');

    const data = submission.data || {};
    const attendees = submission.attendees || [];
    const approvals = submission.approvals || [];
    const checkbox = (condition) => condition ? 'checked' : '';

    const MAX_ATTENDEES = 40;
    let attendeesHtml = '';

    for (let i = 0; i < MAX_ATTENDEES; i++) {
        const attendee = attendees?.[i] || {};
        attendeesHtml += `
            <tr>
                <td colspan="3" class="attendees-row">${attendee.name || ''}</td>
                <td colspan="2" class="attendees-row">${attendee.position || ''}</td>
                <td class="attendees-row">${attendee.department || ''}</td>
            </tr>`;
    }

    const dateOfTraining = new Date(data.datetime);
    const formattedDateOfTraining = dateOfTraining.toLocaleString(undefined, {
    weekday: 'long', year: 'numeric', month: 'long',
    day: 'numeric', hour: 'numeric', minute: '2-digit'
    });

    const dateOfRequest = new Date(data.dateOfRequest);
    const formattedDateOfRequest = dateOfRequest.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });


    const cost = Number(data.cost);
    const formattedCost = `Php. ${cost.toFixed(2)}`;

    return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Training Request</title>
            <style>${css}</style>
        </head>
        <body>
            <div>
                    <div class="boxed">
                        Alliance Internal
                    </div>
                    <div class="header-form">
                        <img src="data:image/png;base64,${base64String}" alt="ATC LOGO" class="logo"/>
                    </div>
                    <div class="form-container">
                        <table class="form-table">
                            <tr>
                                <td colspan="4" class="form-title">
                                    TRAINING REQUEST
                                </td>
                            </tr>
                        </table>
                        <table class="form-table">
                            <tr>
                                <td colspan="1" class="bold-text">Employee Name</td>
                                <td colspan="2"><div id="employeeName" class="print-field-flatPDF short-field">${data.employeeName || ''}</div></td>
                                <td colspan="1" class="bold-text">Position</td>
                                <td colspan="2"><div id="position" class="print-field-flatPDF">${data.position || ''}</div></td>
                            </tr>
                            <tr>
                                <td colspan="1" class="bold-text">Department</td>
                                <td colspan="2"><div id="department" class="print-field-flatPDF short-field">${data.department || ''}</div></td>
                                <td colspan="1" class="bold-text">Date of Request</td>
                                <td colspan="2"><div id="dateOfRequest" class="print-field-flatPDF ">${formattedDateOfRequest || ''}</div></td>
                            </tr>
                        </table >
                        <table class="form-table">
                            <tr>
                                <td class="empty-row"></td>
                            </tr>
                        </table>
                        <table class="form-table">
                            <tr><td colspan="6" class="header-row bold-text">TRAINING DETAILS</td></tr>
                            <tr>
                                <td colspan="6">
                                    <div class="training-type-row">
                                        <label><input type="checkbox" id="internalCheckbox" disabled ${checkbox(data.trainingType?.toLowerCase() === 'internal')}> INTERNAL</label>
                                        <label><input type="checkbox" id="externalCheckbox" disabled ${checkbox(data.trainingType?.toLowerCase() === 'external')}> EXTERNAL</label>
                                    </div>
                                </td>
                            </tr>
                            <!--
                            <tr id="subheader" class="header-row">
                                <td colspan="3">Name of Attendee(s)</td>
                                <td colspan="2">Position</td>
                                <td>Department</td>
                            </tr>
                            <tr id="attendees"></tr>
                            -->
                            <tr>
                                <td colspan="6">
                                    <span class="bold-text">Course Title:</span><br>
                                    <div id="courseTitle" class="print-field long-field">${data.courseTitle || ''}</div>
                                </td>
                            </tr>
                            <tr>
                                <td colspan="2">
                                    <span class="bold-text">Date/Time:</span><br>
                                    <div id="datetime" class="print-fieldPDF long-field">${formattedDateOfTraining || ''}</div>
                                </td>
                                <td colspan="4">
                                    <span class="bold-text">Venue:</span><br>
                                    <div id="venue" class="print-fieldPDF long-field">${data.venue || ''}</div>
                                </td>
                            </tr>
                            <tr>
                                <td colspan="6">
                                    <span class="bold-text">Purpose:</span><br>
                                    <div id="purpose" class="print-field-longPDF long-field">${data.purpose || ''}</div>
                                </td>
                            </tr>
                            <tr>
                                <td colspan="6">
                                    <div class="cost-row">
                                        <span class="bold-text">Total Cost of Training:</span><br>
                                        <div id="cost"  class="print-field-flat">${formattedCost || ''}</div>
                                    </div>
                                </td>
                            </tr>
                        </table>
                        <table class="form-table">
                            <tr>
                                <td colspan="3">
                                    <div class="signature-row">
                                        <div class="bold-text"><i>Requested By:</i></div>
                                        <div id="requestedBy" class="sign-print-fieldPDF center-text sign-area">${(data.requestedBy).toUpperCase() || ''} / ${'&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;'}</div>
                                    </div>
                                </td>
                                <td colspan="3">
                                    <div class="signature-row">
                                    <div class="bold-text"><i>Noted By:</i></div>
                                    <div id="notedBy" class="sign-print-fieldPDF center-text sign-area">${(data.notedBy || '').toUpperCase()} / ${'&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;'}</div>
                                    </div>
                                </td>
                            </tr>
                            <tr>
                                <td colspan="3" class="center-text">Signature Over Printed Name / Date</td>
                                <td colspan="3" class="center-text">Department Manager/Division Head / Date</td>
                            </tr>
                        </table>
                        <table class="form-table">
                            <tr>
                                <td class="empty-row"></td>
                            </tr>
                        </table>
                        <table class="form-table">
                            <tr class="center-text">
                                <td colspan="10">TO BE FILLED OUT BY HUMAN RESOURCES SECTION<br></td>
                            </tr>
                            <tr class="center-text">
                                <td colspan="3">Please Check:</td>
                                <td>YES</td>
                                <td>NO</td>
                                <td>N/A</td>
                                <td colspan="4">REMARKS</td>
                            </tr>
                            <tr>
                                <td colspan="3">Binding Contract</td>
                                <td class="center-text"><input type="checkbox" id="contractyes" disabled ${checkbox(data.contract?.toLowerCase() === 'yes')}></td>
                                <td class="center-text"><input type="checkbox" id="contractno" disabled ${checkbox(data.contract?.toLowerCase() === 'no')}></td>
                                <td class="center-text"><input type="checkbox" id="contractn/a" disabled ${checkbox(data.contract?.toLowerCase() === 'n/a')}></td>
                                <td colspan="4" rowspan="2"><div id="remarks" class="print-field-longPDF remarks-long-field" >${data.remarks || ''}</div></td>
                            </tr>
                            <tr>
                                <td colspan="3">Included in Budget</td>
                                <td class="center-text"><input type="checkbox" id="budgetyes" disabled ${checkbox(data.budget?.toLowerCase() === 'yes')}></td>
                                <td class="center-text"><input type="checkbox" id="budgetno" disabled ${checkbox(data.budget?.toLowerCase() === 'no')}></td>
                                <td class="center-text"><input type="checkbox" id="budgetn/a" disabled ${checkbox(data.budget?.toLowerCase() === 'n/a')}></td>
                            </tr>
                        </table>
                        <table class="form-table">
                            <tr>
                                <td class="empty-row"></td>
                            </tr>
                        </table>
                        <table class="form-table">
                            <tr><td colspan="3" class="bold-text"><i>Approved by:</i></td></tr>
                            <tr>
                                <td>
                                    <div id="signatory1name" class="sign-print-fieldPDF center-text signature-row sign-area">${approvals[0].name}</div>
                                    <div id="signatory1details" class="sign-print-fieldPDF center-text signature-row small-text">${approvals[0].role} / ${'&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;'}</div>
                                </td>
                                <td>
                                    <div id="signatory2name" class="sign-print-fieldPDF center-text signature-row sign-area">${approvals[1].name}</div>
                                    <div id="signatory2details" class="sign-print-fieldPDF center-text signature-row small-text">${approvals[1].role} / ${'&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;'}</div>
                                </td>
                                <td>
                                    <div id="signatory3name" class="sign-print-fieldPDF center-text signature-row sign-area">${approvals[2].name}</div>
                                    <div id="signatory3details" class="sign-print-fieldPDF center-text signature-row small-text">${approvals[2].role} / ${'&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;'}</div>
                                </td>
                            </tr>
                        </table>
                    </div>
                    <div class="footer-form">
                        <label><i>HRA-FR-001.010 R.12</i></label>
                    </div>
                    <div style="page-break-before: always; padding-top: 83px;">
                        <table class="form-table">
                            <tr><td colspan="6" class="form-title">ATTENDEE LIST</td></tr>
                            <tr id="subheader" class="attendee-header-row">
                                <td colspan="3">Name of Attendee(s)</td>
                                <td colspan="2">Position</td>
                                <td>Department</td>
                            </tr>

                            <tr id="attendees"></tr>
                            ${attendeesHtml}
                        </table>
                    </div>
            </div>
        </body>
        </html>
    `;
}
module.exports = { renderApprovalHtml };
