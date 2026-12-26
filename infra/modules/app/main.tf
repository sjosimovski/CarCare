resource "kubernetes_namespace_v1" "app" {
  metadata {
    name = var.namespace
  }
}

# Installs the chart into the namespace above.
resource "helm_release" "carcare" {
  name      = "carcare"
  chart     = var.chart_path
  namespace = kubernetes_namespace_v1.app.metadata[0].name

  wait          = true
  wait_for_jobs = true
  timeout       = 600

  set = [
    { name = "imageRegistry", value = var.image_registry },
    { name = "imageTag", value = var.image_tag },
    { name = "apis.coreService.replicas", value = var.core_service_replicas },
    { name = "apis.authService.replicas", value = var.auth_service_replicas },
  ]

  set_sensitive = [
    { name = "secrets.postgresUser", value = var.postgres_user },
    { name = "secrets.postgresPassword", value = var.postgres_password },
    { name = "secrets.jwtSecret", value = var.jwt_secret },
  ]
}
