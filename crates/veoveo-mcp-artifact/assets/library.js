// Artifact's library: pages of the artifacts a person may read, newest first, each opening through
// the Hub's /view/ page, which frames it on the content domain.
veoveoGallery((ui) => {
  const address = (search, cursor) => {
    const query = new URLSearchParams();
    if (search) query.set("name", search);
    if (cursor != null) query.set("cursor", cursor);
    const text = query.toString().replaceAll("+", "%20");
    return text ? `artifact://artifacts?${text}` : "artifact://artifacts";
  };
  const itemOf = ({ artifact, level }) => ({
    key: artifact.artifactId,
    name: artifact.name,
    kind: ui.kindOf(artifact.name, artifact.mediaType),
    about: ui.size(artifact.size),
    fields: { ...artifact, level },
    url: `/view/artifact/${artifact.artifactId}/${encodeURIComponent(artifact.name)}`,
  });
  const artifactFrom = ({ previewArtifact }) =>
    typeof previewArtifact === "string" &&
    /^[a-f0-9]{8}-[a-f0-9]{4}-7[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(previewArtifact)
      ? previewArtifact : null;
  return {
    title: "Artifacts",
    placeholder: "Name starts with",
    remoteSearch: true,
    refresh: true,
    list: async ({ search, cursor }) => {
      const page = await ui.read(address(search, cursor));
      return {
        items: page.items.map(itemOf),
        nextCursor: page.nextCursor,
        recheckAfter: 60000,
        empty: "No artifacts here.",
      };
    },
    thumbnail: (item, size) => ui.tool("thumbnail", { artifactId: item.key, size }, ui.PICTURE_TIMEOUT),
    thumbnails: async (items, size) => (await ui.tool("thumbnails", { artifactIds: items.map((item) => item.key), size }, ui.PICTURE_TIMEOUT)).thumbnails,
    open: (item) => item.url,
    openLabel: (item) => item.kind === "scene" ? "Open in USD viewer" : "Open file",
    location: {
      encode: (item) => ({ previewArtifact: item.key }),
      key: artifactFrom,
      resolve: async (args) => {
        const id = artifactFrom(args);
        if (!id) return null;
        return itemOf(await ui.read(`artifact://artifacts/${id}`));
      },
    },
  };
});
