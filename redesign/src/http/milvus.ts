import { Octokit } from '@octokit/core';
import axios from 'axios';

const OWNER = 'milvus-io';
const REPOSITORY = 'milvus';

export const getGithubCommits = async (path: string, version: string) => {
  const res = await axios.get(
    `https://api.github.com/repos/milvus-io/milvus-docs/commits?path=${path}&sha=${version}`
  );
  return res;
};

export const getGithubStatics = async () => {
  const auth =
    process.env.REPO_STATICS_KEY || process.env.NEXT_PUBLIC_REPO_STATICS_KEY;
  const octokit = new Octokit({
    auth,
  });
  try {
    const res = await octokit.request('GET /repos/{owner}/{repo}', {
      owner: OWNER,
      repo: REPOSITORY,
    });
    return res.data;
  } catch (error) {
    console.log(error);
    return {
      forks_count: 0,
      stargazers_count: 0,
    };
  }
};

// Cache the release list per build worker, including the offline fallback.
let releases: Promise<string[]>;

async function publishedTags() {
  const client = new Octokit({ auth: process.env.REPO_STATICS_KEY, request: { timeout: 4500 } });
  try {
    const { data } = await client.request('GET /repos/{owner}/{repo}/releases', {
      owner: OWNER, repo: REPOSITORY, per_page: 50,
    });
    return data.filter(tag => !tag.draft && !tag.prerelease).map(tag => tag.tag_name);
  } catch {
    console.warn('Using bundled Milvus release notes for sizing examples.');
    return [];
  }
}

export async function fetchMilvusReleases(versionPrefix = 'v2.6.') {
  releases ??= publishedTags();
  const server = (await releases).find(tag => tag.startsWith(versionPrefix) && /^v\d+\.\d+\.\d+$/.test(tag));
  if (server) return server;
  const { readFileSync } = await import('node:fs');
  const version = versionPrefix === 'v2.5.' ? 'v2.5.x' : 'v2.6.x';
  const notes = readFileSync('src/docs/' + version + '/site/en/release_notes.md', 'utf8');
  return notes.match(/^## (v\d+\.\d+\.\d+)\s*$/m)?.[1] || versionPrefix + '0';
}
