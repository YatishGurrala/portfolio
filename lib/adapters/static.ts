
import { projects, getProjectBySlug as getStaticProjectBySlug } from "@/data/projects";
import {
  products,
  filterPublishedProducts,
  findPublishedProductBySlug,
} from "@/data/products";
import {
  digitalProducts,
  filterPurchasableDigitalProducts,
  findPurchasableDigitalProductBySlug,
} from "@/data/store";
import { experiences } from "@/data/experience";
import { services } from "@/data/services";
import { articles as staticExternalArticles } from "@/data/articles";
import { siteConfig } from "@/data/site";
import { socialLinks, contactFormConfig } from "@/data/socialLinks";
import { skillCategories } from "@/data/skills";
import {
  getPublishedArticlesFromDirectory,
  mergePublishedArticles,
} from "@/lib/articles";
import {
  Project,
  Product,
  DigitalProduct,
  WorkExperience,
  Service,
  Article,
  SocialLink,
  ContactFormConfig,
  SkillCategory,
} from "@/data/types";

export const getPublishedProjects = async (): Promise<Project[]> => {
  return [...projects];
};

export const getFeaturedProjects = async (): Promise<Project[]> => {
  return projects.filter((p) => p.featured);
};

export const getProjectBySlug = async (slug: string): Promise<Project | null> => {
  return getStaticProjectBySlug(slug) || null;
};

export const getPublishedProducts = async (): Promise<Product[]> => {
  return filterPublishedProducts(products);
};

export const getFeaturedProducts = async (): Promise<Product[]> => {
  return filterPublishedProducts(products).filter((p) => p.featured);
};

export const getProductBySlug = async (slug: string): Promise<Product | null> => {
  return findPublishedProductBySlug(products, slug);
};

export const getPublishedStoreItems = async (): Promise<DigitalProduct[]> => {
  return filterPurchasableDigitalProducts(digitalProducts);
};

export const getFeaturedStoreItems = async (): Promise<DigitalProduct[]> => {
  return filterPurchasableDigitalProducts(digitalProducts).filter((item) => item.featured);
};

export const getStoreItemBySlug = async (slug: string): Promise<DigitalProduct | null> => {
  return findPurchasableDigitalProductBySlug(digitalProducts, slug);
};

export const getPublishedExperiences = async (): Promise<WorkExperience[]> => {
  return [...experiences];
};

export const getPublishedServices = async (): Promise<Service[]> => {
  return [...services];
};

export const getPublishedArticles = async (): Promise<Article[]> => {
  const mdxArticles = getPublishedArticlesFromDirectory();
  return mergePublishedArticles(mdxArticles, staticExternalArticles);
};

export const getArticleBySlug = async (slug: string): Promise<Article | null> => {
  const published = await getPublishedArticles();
  return published.find((article) => article.slug === slug) || null;
};

export const getSiteProfile = async () => {
  return { ...siteConfig };
};

export const getSocialLinks = async (): Promise<SocialLink[]> => {
  return socialLinks.filter((link) => link.href.trim().length > 0);
};

export const getContactConfig = async (): Promise<ContactFormConfig | null> => {
  return { ...contactFormConfig };
};

export const getSkillCategories = async (): Promise<SkillCategory[]> => {
  return [...skillCategories];
};
