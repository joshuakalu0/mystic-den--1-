import { Octokit } from "@octokit/rest";

export interface GitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  name: string | null;
  email: string | null;
  bio: string | null;
  location: string | null;
  blog: string | null;
  company: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
}

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  private: boolean;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  pushed_at: string | null;
  size: number;
  default_branch: string | null;
  topics: string[];
  open_issues_count: number;
  visibility: string;
}

class GitHubAPI {
  private octokit: Octokit | null = null;
  private accessToken: string | null = null;

  setAccessToken(token: string) {
    this.accessToken = token;
    this.octokit = new Octokit({
      auth: token,
    });
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  isAuthenticated(): boolean {
    return !!this.accessToken && !!this.octokit;
  }

  async getCurrentUser(): Promise<GitHubUser> {
    if (!this.octokit) {
      throw new Error("GitHub API not authenticated");
    }

    const { data } = await this.octokit.users.getAuthenticated();
    return data as GitHubUser;
  }

  async getUserRepositories(options: {
    sort?: "created" | "updated" | "pushed" | "full_name";
    direction?: "asc" | "desc";
    per_page?: number;
    page?: number;
    type?: "all" | "owner" | "public" | "private" | "member";
  } = {}): Promise<GitHubRepository[]> {
    if (!this.octokit) {
      throw new Error("GitHub API not authenticated");
    }

    const {
      sort = "updated",
      direction = "desc",
      per_page = 100,
      page = 1,
      type = "owner"
    } = options;

    const { data } = await this.octokit.repos.listForAuthenticatedUser({
      sort,
      direction,
      per_page,
      page,
      type,
    });

    return data as GitHubRepository[];
  }

  async getRepository(owner: string, repo: string): Promise<GitHubRepository> {
    if (!this.octokit) {
      throw new Error("GitHub API not authenticated");
    }

    const { data } = await this.octokit.repos.get({
      owner,
      repo,
    });

    return data as GitHubRepository;
  }

  async getUserStats(): Promise<{
    totalRepos: number;
    totalStars: number;
    totalForks: number;
    publicRepos: number;
    privateRepos: number;
  }> {
    if (!this.octokit) {
      throw new Error("GitHub API not authenticated");
    }

    const repos = await this.getUserRepositories({ per_page: 100 });
    
    const totalRepos = repos.length;
    const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    const totalForks = repos.reduce((sum, repo) => sum + repo.forks_count, 0);
    const publicRepos = repos.filter(repo => !repo.private).length;
    const privateRepos = repos.filter(repo => repo.private).length;

    return {
      totalRepos,
      totalStars,
      totalForks,
      publicRepos,
      privateRepos,
    };
  }

  // OAuth flow helpers
  static getAuthURL(clientId: string, redirectUri: string, scopes: string[] = ["repo", "user"]): string {
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      scope: scopes.join(" "),
      response_type: "code",
    });

    return `https://github.com/login/oauth/authorize?${params.toString()}`;
  }

  static async exchangeCodeForToken(
    code: string,
    clientId: string,
    clientSecret: string
  ): Promise<string> {
    const response = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code: code,
      }),
    });

    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error_description || data.error);
    }

    return data.access_token;
  }
}

export const githubAPI = new GitHubAPI();

// Language colors for repository display
export const getLanguageColor = (language: string | null): string => {
  const colors: { [key: string]: string } = {
    TypeScript: "#3178c6",
    JavaScript: "#f1e05a",
    Python: "#3572A5",
    Java: "#b07219",
    Go: "#00ADD8",
    Rust: "#dea584",
    CSS: "#1572B6",
    HTML: "#e34c26",
    PHP: "#4F5D95",
    Ruby: "#701516",
    Swift: "#fa7343",
    Kotlin: "#A97BFF",
    Dart: "#00B4AB",
    "C++": "#f34b7d",
    "C#": "#239120",
    C: "#555555",
    Shell: "#89e051",
    Vue: "#4FC08D",
    React: "#61DAFB",
  };
  return colors[language || ""] || "#6b7280";
};

// Helper to format dates
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
  
  if (diffInHours < 1) {
    return "Just now";
  } else if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours === 1 ? "" : "s"} ago`;
  } else if (diffInHours < 24 * 7) {
    const days = Math.floor(diffInHours / 24);
    return `${days} day${days === 1 ? "" : "s"} ago`;
  } else if (diffInHours < 24 * 30) {
    const weeks = Math.floor(diffInHours / (24 * 7));
    return `${weeks} week${weeks === 1 ? "" : "s"} ago`;
  } else {
    return date.toLocaleDateString();
  }
};
