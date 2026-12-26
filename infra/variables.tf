# Input variables of the root configuration.

variable "cluster_name" {
  description = "Name of the kind cluster."
  type        = string
  default     = "carcare-tf"
}

variable "env" {
  description = "Environment to deploy: dev or prod."
  type        = string

  validation {
    condition     = contains(["dev", "prod"], var.env)
    error_message = "env must be \"dev\" or \"prod\"."
  }
}

variable "core_service_replicas" {
  description = "Number of core-service pods."
  type        = number
}

variable "auth_service_replicas" {
  description = "Number of auth-service pods."
  type        = number
}

variable "image_registry" {
  description = "Registry prefix of the application images."
  type        = string
  default     = "ghcr.io/sjosimovski"
}

variable "image_tag" {
  description = "Version tag of the application images."
  type        = string
  default     = "v1"
}

variable "postgres_user" {
  description = "PostgreSQL user (set in secret.auto.tfvars)."
  type        = string
  sensitive   = true
}

variable "postgres_password" {
  description = "PostgreSQL password (set in secret.auto.tfvars)."
  type        = string
  sensitive   = true
}

variable "jwt_secret" {
  description = "Secret used to sign login tokens (set in secret.auto.tfvars)."
  type        = string
  sensitive   = true
}
