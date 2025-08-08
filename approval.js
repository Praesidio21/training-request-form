document.addEventListener("DOMContentLoaded", async () => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    if (!id) {
        alert("Submission ID not found in URL.");
        return;
    }

    let data;

    try {
        const response = await fetch('/submissions');
        const submissions = await response.json();
        data = submissions.find(sub => String(sub.id) === String(id));

        if (!data) {
            alert("Submission not found.");
            return;
        }

        const dateOfRequest = new Date(data.data.dateOfRequest);
        const formattedDateOfRequest = dateOfRequest.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });


        const dateOfTraining = new Date(data.data.datetime);
        const formattedDateOfTraining = dateOfTraining.toLocaleString(undefined, {
        weekday: 'long', year: 'numeric', month: 'long',
        day: 'numeric', hour: 'numeric', minute: '2-digit'
        });

        const cost = Number(data.data.cost);
        const formattedCost = `Php. ${cost.toFixed(2)}`;

        document.getElementById("employeeName").textContent = data.data.employeeName;
        document.getElementById("position").textContent = data.data.position;
        document.getElementById("department").textContent = data.data.department;
        document.getElementById("dateOfRequest").textContent = formattedDateOfRequest;
        document.getElementById("courseTitle").textContent = data.data.courseTitle;
        document.getElementById("datetime").textContent = formattedDateOfTraining;
        document.getElementById("venue").textContent = data.data.venue;
        document.getElementById("purpose").textContent = data.data.purpose;
        document.getElementById("cost").textContent = formattedCost;
        document.getElementById("requestedBy").textContent = `${data.data.requestedBy} /          `.toUpperCase();
        document.getElementById("requestedBy").style.whiteSpace = "pre";
        document.getElementById("requestedBy").style.fontFamily = "monospace";
        document.getElementById("notedBy").textContent = `${data.data.notedBy} /          `.toUpperCase();
        document.getElementById("notedBy").style.whiteSpace = "pre";
        document.getElementById("notedBy").style.fontFamily = "monospace";
        document.getElementById("remarks").textContent = data.data.remarks || "";
        document.getElementById("internalCheckbox").checked = data.data.trainingType?.toLowerCase() === "internal";
        document.getElementById("externalCheckbox").checked = data.data.trainingType?.toLowerCase() === "external";
        document.getElementById("contractyes").checked = data.data.contract?.toLowerCase() === "yes";
        document.getElementById("contractno").checked = data.data.contract?.toLowerCase() === "no";
        document.getElementById("contractn/a").checked = data.data.contract?.toLowerCase() === "n/a";
        document.getElementById("budgetyes").checked = data.data.budget?.toLowerCase() === "yes";
        document.getElementById("budgetno").checked = data.data.budget?.toLowerCase() === "no";
        document.getElementById("budgetn/a").checked = data.data.budget?.toLowerCase() === "n/a";

        const attendeeCells = Array.from(document.querySelectorAll('td.attendees-row'));
        const rows = [];
        for (let i = 0; i < attendeeCells.length; i += 3) {
        rows.push(attendeeCells.slice(i, i + 3));
        }

        if (data.attendees?.length) {
        data.attendees.forEach((attendee, index) => {
            if (rows[index]) {
            rows[index][0].textContent = attendee.name || '';
            rows[index][1].textContent = attendee.position || '';
            rows[index][2].textContent = attendee.department || '';
            }
        });
        }

        for (let i = data.attendees.length; i < rows.length; i++) {
        rows[i][0].textContent = '';
        rows[i][1].textContent = '';
        rows[i][2].textContent = '';
        }

        
        const subheaderRow = document.getElementById("subheader");
        const tbody = subheaderRow.parentNode;

        while (subheaderRow.nextSibling && subheaderRow.nextSibling.id !== "attendees") {
            tbody.removeChild(subheaderRow.nextSibling);
        }

        if (data.attendees?.length) {
            data.attendees.forEach(attendee => {
                const row = document.createElement("tr");
                row.innerHTML = `
                    <td colspan="3" style="height:25px">${attendee.name}</td>
                    <td colspan="2" style="height:25px">${attendee.position}</td>
                    <td style="height:25px">${attendee.department}</td>
                `;
                tbody.insertBefore(row, document.getElementById("attendees"));
            });
        }

        document.getElementById("signatory1name").textContent = data.approvals[0].name;
        document.getElementById("signatory1details").textContent = `${data.approvals[0].role}`;
        document.getElementById("signatory2name").textContent = data.approvals[1].name;
        document.getElementById("signatory2details").textContent = `${data.approvals[1].role}`;
        document.getElementById("signatory3name").textContent = data.approvals[2].name;
        document.getElementById("signatory3details").textContent = `${data.approvals[2].role}`;

    } catch (error) {
        console.error("Error loading submission:", error);
        alert("Failed to load data.");
        return;
    }

    const openBtn = document.getElementById("openModalBtn");
    const closeBtn = document.getElementById("closeModalBtn");
    const submitBtn = document.getElementById("submitModalBtn");
    const modalOverlay = document.getElementById("modalOverlay");
    const exportBtn = document.getElementById("exportPDFBtn");

    openBtn?.addEventListener("click", () => {
        if (data?.data) {
            document.querySelector('#modalOverlay select[name="contract"]').value = data.data.contract || "";
            document.querySelector('#modalOverlay select[name="budget"]').value = data.data.budget || "";
            document.querySelector('#modalOverlay textarea[name="remarks"]').value = data.data.remarks || "";
        }

        modalOverlay.classList.add("active");
    });

    closeBtn?.addEventListener("click", () => {
        modalOverlay.classList.remove("active");
    });

    modalOverlay?.addEventListener("click", (e) => {
        if (e.target === modalOverlay) {
            modalOverlay.classList.remove("active");
        }
    });

    submitBtn?.addEventListener("click", async () => {
        if (!data) {
            Swal.fire({
                icon: 'error',
                title: 'No Submission',
                text: 'No submission loaded to save.',
            });
            return;
        }

        data.data.contract = document.querySelector('#modalOverlay select[name="contract"]').value;
        data.data.budget = document.querySelector('#modalOverlay select[name="budget"]').value;
        data.data.remarks = document.querySelector('#modalOverlay textarea[name="remarks"]').value;

        try {
            const response = await fetch(`/submissions/${data.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });

            if (!response.ok) throw new Error("Failed to save changes.");

            await Swal.fire({
                icon: 'success',
                title: 'Signing Complete',
                text: 'Your updates have been saved successfully.',
                timer: 2000,
                showConfirmButton: false,
                willClose: () => {
                    location.reload();
                }
            });

            modalOverlay.classList.remove("active");
        } catch (err) {
            console.error("Save failed", err);
            Swal.fire({
                icon: 'error',
                title: 'Save Failed',
                text: 'An error occurred while saving. Please try again.',
            });
        }
    });


    exportBtn?.addEventListener("click", async () => {
        if (data?.hrSignedOff === true) {
            Swal.fire({
                icon: 'warning',
                title: 'Export Blocked',
                text: 'Cannot export. HR signing is required.',
            });
            return;
        }

        const result = await Swal.fire({
            title: 'Download PDF File?',
            text: 'Are you sure you want to continue?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Yes, export to PDF',
            cancelButtonText: 'Cancel'
        });

        if (!result.isConfirmed) return;

        try {
            const response = await fetch(`/export/${id}`);
            if (!response.ok) throw new Error("Failed to generate PDF");

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            const a = document.createElement("a");
            a.href = url;
            a.download = `${id} - ${data.data.employeeName}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();

            window.URL.revokeObjectURL(url);

            Swal.fire({
                icon: 'success',
                title: 'Export Complete',
                text: 'The PDF has been downloaded.',
                timer: 2000,
                showConfirmButton: false
            });
        } catch (err) {
            console.error("Export failed:", err);
            Swal.fire({
                icon: 'error',
                title: 'Export Failed',
                text: 'Something went wrong. See the console for details.'
            });
        }
    });
});
