const githubRepo = "https://github.com/alibey-10/shadtionary";
const githubBranch = "main";

export const urls = {
	github: githubRepo,
	githubNewIssue: `${githubRepo}/issues/new`,
	x: "https://x.com/alibey_10",
	contentEdit: (slug: string) =>
		`${githubRepo}/edit/${githubBranch}/src/content/${slug}.md`,
	comparisonEdit: (slug: string) =>
		`${githubRepo}/edit/${githubBranch}/src/content/comparisons/${slug}.md`,
};
