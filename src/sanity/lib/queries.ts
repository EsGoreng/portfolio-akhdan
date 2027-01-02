import { defineQuery } from "next-sanity";

export const PERSONAL_QUERY = defineQuery(/* groq */ `
  *[_id == "personal"][0]{
    name,
    headline,
    description,
    roles[]{
      _key,
      title,
      description
    },
    "cvFileUrl": cvFile.asset->url,
    "cvFileName": cvFile.asset->originalFilename,
    education[]{
      _key,
      degree,
      institution,
      period,
      description
    }
  }
`);

export const CONTACT_QUERY = defineQuery(/* groq */ `
  *[_id == "contact"][0]{
    email,
    linkedin,
    github,
    instagram
  }
`);

export const PROJECTS_QUERY = defineQuery(/* groq */ `
  *[_type == "project"] | order(_createdAt desc){
    _id,
    "slug": slug.current,
    name,
    featured,
    category,
    year,
    location,
    description,
    roles,
    team,
    client{
      name,
      url
    },
    recognitions,
    url,
    medias[]{
      _key,
      title,
      caption,
      "imageUrl": image.asset->url,
      "imageAlt": image.alt
    }
  }
`);

export const PROJECT_BY_SLUG_QUERY = defineQuery(/* groq */ `
  *[_type == "project" && slug.current == $slug][0]{
    _id,
    "slug": slug.current,
    name,
    featured,
    category,
    year,
    location,
    description,
    roles,
    team,
    client{
      name,
      url
    },
    recognitions,
    url,
    medias[]{
      _key,
      title,
      caption,
      "imageUrl": image.asset->url,
      "imageAlt": image.alt
    },
    content[]{
      ...,
      _type == "image" => {
        ...,
        "imageUrl": asset->url,
        "dimensions": asset->metadata.dimensions
      }
    }
  }
`);

export const PROJECT_INDEX_QUERY = defineQuery(/* groq */ `
  *[_type == "project"] | order(_createdAt desc){
    _id,
    "slug": slug.current,
    name,
    featured,
    category,
    location,
    "primaryRole": roles[0],
    "mediaCount": count(medias),
    "coverUrl": medias[0].image.asset->url,
    "coverAlt": medias[0].image.alt
  }
`);

export const PROJECT_NAV_QUERY = defineQuery(/* groq */ `
  *[_type == "project" && defined(slug.current)] | order(_createdAt desc){
    "slug": slug.current,
    name,
    category
  }
`);
