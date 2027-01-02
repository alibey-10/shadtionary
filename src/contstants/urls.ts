const githubName = "alibey-10/shadtionary";
const githubRepo = `https://github.com/${githubName}`;
const githubBranch = "main";

export const urls = {
	github: githubRepo,
	githubApi: `https://api.github.com/repos/${githubName}`,
	githubNewIssue: `${githubRepo}/issues/new`,
	x: "https://x.com/alibey_10",
	contentEdit: (slug: string) =>
		`${githubRepo}/edit/${githubBranch}/src/content/${slug}.md`,
	comparisonEdit: (slug: string) =>
		`${githubRepo}/edit/${githubBranch}/src/content/comparisons/${slug}.md`,
};
