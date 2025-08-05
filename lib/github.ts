import { Octokit } from "@octokit/rest";

export function getGitHubClient(accessToken: string) {
  return new Octokit({
    auth: accessToken,
  });
}

export async function fetchUserRepositories(accessToken: string) {
  const octokit = getGitHubClient(accessToken);
  
  try {
    const { data } = await octokit.repos.listForAuthenticatedUser({
      sort: "updated",
      per_page: 100,
    });
    
    return data;
  } catch (error) {
    console.error("Error fetching repositories:", error);
    throw error;
  }
}

export async function fetchRepository(accessToken: string, owner: string, repo: string) {
  const octokit = getGitHubClient(accessToken);
  
  try {
    const { data } = await octokit.repos.get({
      owner,
      repo,
    });
    
    return data;
  } catch (error) {
    console.error("Error fetching repository:", error);
    throw error;
  }
}

export async function fetchUserProfile(accessToken: string) {
  const octokit = getGitHubClient(accessToken);
  
  try {
    const { data } = await octokit.users.getAuthenticated();
    return data;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    throw error;
  }
}
