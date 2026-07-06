// ============================================================
// PIPELINE 3 — Jenkins (declarative pipeline)
// Config lives in: Jenkinsfile (repo root), Groovy syntax
// Trigger model: webhooks/polling; you host the server yourself
// ============================================================
pipeline {
    agent {
        docker { image 'node:22' }   // requires Docker on the Jenkins node
    }

    options {
        timestamps()
    }

    stages {
        stage('Install') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Test') {
            steps {
                sh 'npx jest --coverage --ci'
            }
        }
    }

    post {
        always {
            archiveArtifacts artifacts: 'coverage/**', allowEmptyArchive: true
        }
        failure {
            echo 'API contract broken — merge should be blocked.'
        }
    }
}
