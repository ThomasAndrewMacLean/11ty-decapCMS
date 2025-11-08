const { DateTime } = require("luxon");
const fs = require("fs");
const yaml = require("js-yaml");

module.exports = function (eleventyConfig) {
  // Passthrough copy for CMS
  eleventyConfig.addPassthroughCopy("src/admin");
  eleventyConfig.addPassthroughCopy("src/assets/uploads");

  // Date filter for templates
  eleventyConfig.addFilter("date", (dateObj, format = "yyyy") => {
    return DateTime.fromJSDate(dateObj, { zone: "utc" }).toFormat(format);
  });

  // Truncate filter for content previews
  eleventyConfig.addFilter("truncate", (content, length = 150) => {
    if (!content) return "";
    const text = content.replace(/<[^>]*>/g, ""); // Remove HTML tags
    return text.length > length ? text.substring(0, length) + "..." : text;
  });

  // Event collection (sorted chronologically, newest first)
  eleventyConfig.addCollection("events", function (collectionApi) {
    return collectionApi.getFilteredByGlob("src/events/*.md").sort((a, b) => {
      return new Date(b.data.date) - new Date(a.data.date);
    });
  });

  // Homepage data
  eleventyConfig.addGlobalData("homepage", function () {
    const file = fs.readFileSync("src/settings/homepage.yml", "utf8");
    return yaml.load(file);
  });

  // Add "now" global variable (the build time)
  eleventyConfig.addGlobalData("now", new Date());

  return {
    dir: {
      input: "src",
      output: "_site",
    },
  };
};
