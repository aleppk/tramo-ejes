import java.util.Properties
import javax.inject.Inject

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Firma: lee keystore.properties (fuera del código). Ruta en -PfirmaProps o en la variable TRAMO_FIRMA_PROPS.
val firmaPath: String? = (project.findProperty("firmaProps") as String?) ?: System.getenv("TRAMO_FIRMA_PROPS")
val firma = Properties().apply { firmaPath?.let { f -> file(f).takeIf { it.exists() }?.inputStream()?.use { load(it) } } }

// Núcleo web común: la propia compilación copia ../comun/web dentro de los assets (assets/web).
// Funciona igual en Windows, Linux o el servidor de F-Droid, sin PowerShell. No se duplica a mano.
// Se excluyen sw.js y manifest.webmanifest: solo sirven para la versión web (PWA).
abstract class CopiarNucleoWeb : DefaultTask() {
    @get:InputDirectory
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val origen: DirectoryProperty

    @get:OutputDirectory
    abstract val salida: DirectoryProperty

    @get:Inject
    abstract val ficheros: FileSystemOperations

    @TaskAction
    fun copiar() {
        ficheros.sync {
            from(origen) { exclude("sw.js", "manifest.webmanifest", "**/*.md") }
            into(salida.dir("web"))
        }
    }
}

val copiarNucleoWeb = tasks.register<CopiarNucleoWeb>("copiarNucleoWeb") {
    origen.set(rootProject.layout.projectDirectory.dir("../comun/web"))
}

android {
    namespace = "com.consultoriatramo.ejes"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.consultoriatramo.ejes"
        minSdk = 26
        targetSdk = 36
        versionCode = 1
        versionName = "1.0.0"
    }

    signingConfigs {
        if (firma.getProperty("storeFile") != null) {
            create("publicacion") {
                storeFile = file(firma.getProperty("storeFile"))
                storePassword = firma.getProperty("storePassword")
                keyAlias = firma.getProperty("keyAlias")
                keyPassword = firma.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            // Sin datos de Git dentro del APK: facilita compilaciones reproducibles (F-Droid).
            vcsInfo.include = false
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfigs.findByName("publicacion")?.let { signingConfig = it }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }

    buildFeatures { buildConfig = false; resValues = false }
    packaging { resources { excludes += setOf("META-INF/**", "kotlin/**", "DebugProbesKt.bin") } }
    dependenciesInfo { includeInApk = false; includeInBundle = false }
    lint { checkReleaseBuilds = false }
}

dependencies {
    // Sin dependencias externas: solo el SDK de Android + kotlin-stdlib (recortada por R8).
}

androidComponents {
    onVariants { variante ->
        variante.sources.assets?.addGeneratedSourceDirectory(copiarNucleoWeb, CopiarNucleoWeb::salida)
    }
}
