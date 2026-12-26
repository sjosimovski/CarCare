variable "namespace" {
  description = "Namespace to create and install the application into."
  type        = string
}

variable "chart_path" {
  description = "Path to the Helm chart of the application."
  type        = string
}

variable "image_registry" {
  description = "Registry prefix of the application images."
  type        = string
}

variable "image_tag" {
  description = "Version tag of the application images."
  type        = string
}

variable "core_service_replicas" {
  description = "Number of core-service pods."
  type        = number
}

variable "auth_service_replicas" {
  description = "Number of auth-service pods."
  type        = number
}

variable "postgres_user" {
  description = "PostgreSQL user."
  type        = string
  sensitive   = true
}

variable "postgres_password" {
  description = "PostgreSQL password."
  type        = string
  sensitive   = true
}

variable "jwt_secret" {
  description = "Secret used to sign login tokens."
  type        = string
  sensitive   = true
}
