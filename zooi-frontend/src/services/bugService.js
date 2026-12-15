
const API_BASE_URL = "http://localhost:8080/api/bugs";

export async function getAllBugs() {
  const response = await fetch(API_BASE_URL, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Unable to load bug reports");
  }

  return response.json();
}

export async function createBug(bug) {
  const response = await fetch(API_BASE_URL, {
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
  const response = await fetch(`${API_BASE_URL}/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Unable to delete bug report");
  }
}

export async function updateBugStatus(id, status) {
  const response = await fetch(`${API_BASE_URL}/${id}/status`, {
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
  const response = await fetch("http://localhost:8080/api/ai/analyze", {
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
