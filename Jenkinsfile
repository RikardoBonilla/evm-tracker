// CI pipeline: install, lint, unit tests with coverage, integration tests and Docker images.
//
// Agent requirements: a Linux agent labelled "docker" with Node.js 24 and the Docker CLI.
// Jenkins plugins: Pipeline, HashiCorp Vault (withVault) and Credentials.
//
// Secrets never live in this file or in the repository. They are read from HashiCorp Vault:
//   - VAULT_ADDR: Jenkins global environment variable with the Vault URL.
//   - "vault-approle": Jenkins credential (Vault AppRole) that lets Jenkins log in to Vault.
//   - secret/evm-tracker/registry: KV v2 secret with the keys url, username and password.
// The tests need no secrets: the integration tests start an in-memory MongoDB and fake services.

// buildArgs: only the web image needs one, the API URL the browser will call.
def SERVICES = [
  [name: 'evm-service', dockerfile: 'services/evm-service/Dockerfile', buildArgs: ''],
  [name: 'projects-service', dockerfile: 'services/projects-service/Dockerfile', buildArgs: ''],
  [name: 'web', dockerfile: 'apps/mobile/Dockerfile', buildArgs: '--build-arg EXPO_PUBLIC_API_URL="$WEB_API_URL"'],
]

def VAULT_CONFIGURATION = [
  vaultUrl: env.VAULT_ADDR,
  vaultCredentialId: 'vault-approle',
  engineVersion: 2,
]

def REGISTRY_SECRETS = [[
  path: 'secret/evm-tracker/registry',
  secretValues: [
    [envVar: 'REGISTRY_URL', vaultKey: 'url'],
    [envVar: 'REGISTRY_USERNAME', vaultKey: 'username'],
    [envVar: 'REGISTRY_PASSWORD', vaultKey: 'password'],
  ],
]]

pipeline {
  agent { label 'docker' }

  options {
    timeout(time: 30, unit: 'MINUTES')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '20'))
    timestamps()
  }

  environment {
    CI = 'true'
    IMAGE_TAG = "${env.GIT_COMMIT?.take(12) ?: env.BUILD_NUMBER}"
    // The web image needs the API URL the browser will call; set it per environment in Jenkins.
    WEB_API_URL = "${env.EVM_TRACKER_API_URL ?: 'http://localhost:3000'}"
  }

  stages {
    stage('Install') {
      steps {
        sh 'node --version && npm --version'
        sh 'npm ci'
      }
    }

    stage('Lint') {
      steps {
        sh 'npm run lint'
        sh 'npm run format:check'
      }
    }

    stage('Unit tests') {
      // Each suite fails the build below its coverage threshold (80%).
      parallel {
        stage('evm-service') {
          steps { sh 'npm test --workspace services/evm-service' }
        }
        stage('projects-service') {
          steps { sh 'npm test --workspace services/projects-service' }
        }
        stage('mobile') {
          steps { sh 'npm test --workspace apps/mobile' }
        }
      }
      post {
        always {
          archiveArtifacts artifacts: '**/coverage/lcov-report/**', allowEmptyArchive: true
        }
      }
    }

    stage('Integration tests') {
      steps {
        sh 'npm run test:e2e --workspace services/evm-service'
        sh 'npm run test:e2e --workspace services/projects-service'
      }
    }

    stage('Docker build') {
      steps {
        script {
          SERVICES.each { service ->
            sh """
              docker build -f ${service.dockerfile} ${service.buildArgs} \
                -t evm-tracker/${service.name}:\$IMAGE_TAG .
            """
          }
        }
      }
    }

    stage('Docker push') {
      when {
        anyOf { branch 'develop'; branch 'main' }
      }
      steps {
        withVault(configuration: VAULT_CONFIGURATION, vaultSecrets: REGISTRY_SECRETS) {
          script {
            // Single quotes: the shell reads the secrets, so Groovy never puts them in a command line.
            sh 'echo "$REGISTRY_PASSWORD" | docker login "$REGISTRY_URL" --username "$REGISTRY_USERNAME" --password-stdin'
            try {
              SERVICES.each { service ->
                sh """
                  docker tag evm-tracker/${service.name}:\$IMAGE_TAG \$REGISTRY_URL/evm-tracker/${service.name}:\$IMAGE_TAG
                  docker push \$REGISTRY_URL/evm-tracker/${service.name}:\$IMAGE_TAG
                  docker rmi \$REGISTRY_URL/evm-tracker/${service.name}:\$IMAGE_TAG
                """
              }
            } finally {
              sh 'docker logout "$REGISTRY_URL"'
            }
          }
        }
      }
    }
  }

  post {
    always {
      // Remove only the images this build tagged; other jobs' images on the agent stay.
      script {
        SERVICES.each { service ->
          sh "docker rmi evm-tracker/${service.name}:\$IMAGE_TAG || true"
        }
      }
    }
  }
}
