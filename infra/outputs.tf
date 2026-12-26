output "cluster_name" {
  description = "Name of the kind cluster."
  value       = kind_cluster.this.name
}

output "kubeconfig_path" {
  description = "File to use with kubectl --kubeconfig."
  value       = kind_cluster.this.kubeconfig_path
}

output "api_endpoint" {
  description = "Address of the Kubernetes API server."
  value       = kind_cluster.this.endpoint
}

output "namespace" {
  description = "Namespace the application runs in."
  value       = module.app.namespace
}

output "release_status" {
  description = "Status of the Helm release."
  value       = module.app.release_status
}
