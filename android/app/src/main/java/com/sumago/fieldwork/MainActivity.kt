package com.sumago.fieldwork

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.sumago.fieldwork.ui.navigation.FieldWorkNavGraph
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            FieldWorkTheme {
                FieldWorkNavGraph()
            }
        }
    }
}
