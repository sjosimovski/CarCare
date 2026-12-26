output "namespace" {
  description = "Namespace the application runs in."
  value       = kubernetes_namespace_v1.app.metadata[0].name
}

output "release_status" {
  description = "Status of the Helm release."
  value       = helm_release.carcare.status
}
