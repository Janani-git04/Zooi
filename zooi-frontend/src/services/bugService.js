
const API_BASE_URL = "https://zooi-production.up.railway.app/api";

export async function getAllBugs() {
  const response = await fetch(`${API_BASE_URL}/bugs`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Unable to load bug reports");
  }

  return response.json();
}

export async function createBug(bug) {
  const response = await fetch(`${API_BASE_URL}/bugs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(bug),
  });

  if (!response.ok) {
    throw new Error("Unable to save bug report");
  }

  return response.json();
}

export async function deleteBug(id) {
  const response = await fetch(`${API_BASE_URL}/bugs/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Unable to delete bug report");
  }
}

export async function updateBugStatus(id, status) {
  const response = await fetch(`${API_BASE_URL}/bugs/${id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    throw new Error("Unable to update bug status");
  }

  return response.json();
}

export async function analyzeBug(title, description) {
  const response = await fetch(`${API_BASE_URL}/ai/analyze`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ title, description }),
  });

  if (!response.ok) {
    throw new Error("Unable to analyze bug");
  }

  return response.json();
}
