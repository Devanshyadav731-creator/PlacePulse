const detailPage = document.querySelector(".detail-page[data-place-slug]");
const updateDialog = document.querySelector("#update-dialog");
const openUpdateButtons = document.querySelectorAll("[data-open-update]");
const closeUpdateButtons = document.querySelectorAll("[data-close-update]");
const shareUpdateForm = document.querySelector("#share-update-form");
const updateSuccess = document.querySelector("#update-success");
const reportList = document.querySelector("#browser-report-list");
const browserReports = document.querySelector("#browser-reports");
const browserReportsError = document.querySelector("#browser-reports-error");

const demoReportsStorageKey = "placepulse-demo-reports-v1";
const facilityOptions = new Set(
  [...document.querySelectorAll('input[name="facility"]')].map((input) => input.value),
);
const statusOptions = new Set(
  [...document.querySelectorAll('input[name="status"]')].map((input) => input.value),
);

function isDemoReport(report) {
  return (
    report !== null &&
    typeof report === "object" &&
    !Array.isArray(report) &&
    typeof report.id === "string" &&
    typeof report.placeSlug === "string" &&
    typeof report.placeName === "string" &&
    facilityOptions.has(report.facility) &&
    statusOptions.has(report.status) &&
    typeof report.description === "string" &&
    report.description.length <= 180 &&
    typeof report.createdAt === "string" &&
    Number.isFinite(Date.parse(report.createdAt))
  );
}

function readDemoReports() {
  const savedReports = window.localStorage.getItem(demoReportsStorageKey);
  if (savedReports === null) {
    return [];
  }

  const reports = JSON.parse(savedReports);
  if (!Array.isArray(reports) || !reports.every(isDemoReport)) {
    throw new Error("Stored demo reports have an unexpected format.");
  }

  return reports;
}

function createStatusPill(status) {
  const pill = document.createElement("span");
  pill.className = `status-pill status-${status.toLowerCase().replace(/ /g, "-")}`;
  pill.textContent = status;
  return pill;
}

function createBrowserReport(report) {
  const item = document.createElement("li");
  item.className = "browser-report-item";
  item.dataset.reportId = report.id;

  const card = document.createElement("article");
  card.className = "browser-report-card";

  const heading = document.createElement("div");
  heading.className = "browser-report-heading";

  const reportDetails = document.createElement("div");
  reportDetails.className = "browser-report-details";

  const facility = document.createElement("strong");
  facility.textContent = report.facility;
  reportDetails.append(facility, createStatusPill(report.status));

  const demoBadge = document.createElement("span");
  demoBadge.className = "browser-storage-badge";
  demoBadge.textContent = "BROWSER ONLY · DEMO";
  heading.append(reportDetails, demoBadge);

  const date = new Date(report.createdAt);
  const timestamp = document.createElement("time");
  timestamp.className = "browser-report-time";
  timestamp.dateTime = report.createdAt;
  timestamp.textContent = `Demo timestamp · ${date.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  })} (local device time)`;

  const description = document.createElement("p");
  description.className = "browser-report-description";
  description.textContent = report.description || "No additional description.";

  card.append(heading, timestamp, description);
  item.append(card);
  return item;
}

function renderBrowserReports(reports) {
  const placeReports = reports.filter(
    (report) => report.placeSlug === detailPage.dataset.placeSlug,
  );
  reportList.replaceChildren(...placeReports.map(createBrowserReport));
  browserReports.hidden = placeReports.length === 0;
  browserReportsError.hidden = true;
}

function showBrowserStorageError(message) {
  browserReportsError.textContent = message;
  browserReportsError.hidden = false;
}

function clearValidationError(group, error) {
  group.removeAttribute("aria-invalid");
  error.hidden = true;
}

function showFormError(message) {
  const formError = document.querySelector("#update-form-error");
  formError.textContent = message;
  formError.hidden = false;
}

function clearFormError() {
  const formError = document.querySelector("#update-form-error");
  formError.textContent = "";
  formError.hidden = true;
}

function setLoading(isLoading) {
  const submitButton = document.querySelector("[data-submit-update]");
  const submitLabel = document.querySelector("[data-submit-label]");
  const spinner = document.querySelector(".submit-spinner");
  const loadingMessage = document.querySelector("#form-loading-message");

  submitButton.disabled = isLoading;
  shareUpdateForm.setAttribute("aria-busy", String(isLoading));
  submitLabel.textContent = isLoading ? "Saving in this browser…" : "Save demo update";
  spinner.hidden = !isLoading;
  loadingMessage.hidden = !isLoading;

  for (const button of closeUpdateButtons) {
    button.disabled = isLoading;
  }

  for (const field of shareUpdateForm.querySelectorAll("input, textarea")) {
    field.disabled = isLoading;
  }
}

function resetUpdateForm() {
  shareUpdateForm.reset();
  shareUpdateForm.hidden = false;
  updateSuccess.hidden = true;
  clearFormError();
  clearValidationError(
    document.querySelector("#facility-group"),
    document.querySelector("#facility-error"),
  );
  clearValidationError(
    document.querySelector("#status-group"),
    document.querySelector("#status-error"),
  );
  setLoading(false);
}

function showSuccess(report) {
  const successCopy = document.querySelector("#update-success-copy");
  successCopy.textContent =
    `${report.facility} marked ${report.status}. This update is stored in this browser only and is not shared with other visitors.`;
  shareUpdateForm.hidden = true;
  updateSuccess.hidden = false;
}

function validateUpdateForm() {
  const selectedFacility = shareUpdateForm.querySelector('input[name="facility"]:checked');
  const selectedStatus = shareUpdateForm.querySelector('input[name="status"]:checked');
  const facilityGroup = document.querySelector("#facility-group");
  const statusGroup = document.querySelector("#status-group");
  const facilityError = document.querySelector("#facility-error");
  const statusError = document.querySelector("#status-error");

  facilityGroup.setAttribute("aria-invalid", String(!selectedFacility));
  statusGroup.setAttribute("aria-invalid", String(!selectedStatus));
  facilityError.hidden = Boolean(selectedFacility);
  statusError.hidden = Boolean(selectedStatus);

  if (!selectedFacility || !selectedStatus) {
    (selectedFacility ? statusGroup : facilityGroup)
      .querySelector('input[type="radio"]')
      .focus();
    return null;
  }

  return {
    facility: selectedFacility.value,
    status: selectedStatus.value,
    description: document.querySelector("#update-description").value.trim(),
  };
}

function saveDemoReport(report) {
  const reports = readDemoReports();
  const updatedReports = [report, ...reports];
  window.localStorage.setItem(demoReportsStorageKey, JSON.stringify(updatedReports));
  return updatedReports;
}

if (detailPage && reportList && browserReports && browserReportsError) {
  try {
    renderBrowserReports(readDemoReports());
  } catch (error) {
    console.error("PlacePulse could not read this browser's demo reports.", error);
    showBrowserStorageError(
      "Browser-only demo reports could not be loaded. Existing browser data has not been changed.",
    );
  }
}

if (updateDialog && shareUpdateForm && updateSuccess) {
  let isSubmitting = false;

  for (const button of openUpdateButtons) {
    button.addEventListener("click", () => {
      resetUpdateForm();
      updateDialog.showModal();
    });
  }

  for (const button of closeUpdateButtons) {
    button.addEventListener("click", () => updateDialog.close());
  }

  updateDialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      if (!isSubmitting) {
        updateDialog.close();
      }
    }
  });

  shareUpdateForm.addEventListener("change", (event) => {
    clearFormError();
    if (event.target.name === "facility") {
      clearValidationError(
        document.querySelector("#facility-group"),
        document.querySelector("#facility-error"),
      );
    }
    if (event.target.name === "status") {
      clearValidationError(
        document.querySelector("#status-group"),
        document.querySelector("#status-error"),
      );
    }
  });

  shareUpdateForm.addEventListener("input", clearFormError);

  shareUpdateForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    clearFormError();
    const formValues = validateUpdateForm();
    if (!formValues) {
      return;
    }

    isSubmitting = true;
    setLoading(true);

    window.setTimeout(() => {
      const report = {
        id: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        placeSlug: detailPage.dataset.placeSlug,
        placeName: detailPage.dataset.placeName,
        facility: formValues.facility,
        status: formValues.status,
        description: formValues.description,
        createdAt: new Date().toISOString(),
      };

      let savedReports;
      try {
        savedReports = saveDemoReport(report);
      } catch (error) {
        console.error("PlacePulse could not save a demo report in browser storage.", error);
        showFormError(
          "This browser could not save the demo report. Nothing was added; check browser storage and try again.",
        );
        setLoading(false);
        isSubmitting = false;
        return;
      }

      renderBrowserReports(savedReports);
      setLoading(false);
      isSubmitting = false;
      showSuccess(report);
    }, 550);
  });

  const viewReportButton = document.querySelector("[data-view-browser-report]");
  viewReportButton.addEventListener("click", () => {
    updateDialog.close();
    const reportHeading = document.querySelector("#browser-reports-title");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelector("#browser-reports").scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "center",
    });
    reportHeading.focus({ preventScroll: true });
  });
}
