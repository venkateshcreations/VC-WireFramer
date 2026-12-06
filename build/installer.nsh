!macro customUnInstall
  DeleteRegValue SHELL_CONTEXT "Software\Classes\.vcwf\OpenWithProgids" "VC-WireFramer Project"
  DeleteRegKey /ifempty SHELL_CONTEXT "Software\Classes\.vcwf\OpenWithProgids"
  DeleteRegValue SHELL_CONTEXT "Software\Microsoft\Windows\CurrentVersion\Explorer\FileExts\.vcwf\OpenWithProgids" "VC-WireFramer Project"
  DeleteRegKey /ifempty SHELL_CONTEXT "Software\Microsoft\Windows\CurrentVersion\Explorer\FileExts\.vcwf\OpenWithProgids"
  DeleteRegKey /ifempty SHELL_CONTEXT "Software\Microsoft\Windows\CurrentVersion\Explorer\FileExts\.vcwf\OpenWithList"
  DeleteRegKey /ifempty SHELL_CONTEXT "Software\Microsoft\Windows\CurrentVersion\Explorer\FileExts\.vcwf"
  ReadRegStr $0 SHELL_CONTEXT "Software\Classes\.vcwf" ""
  ${If} $0 == "VC-WireFramer Project"
    DeleteRegValue SHELL_CONTEXT "Software\Classes\.vcwf" ""
    DeleteRegKey /ifempty SHELL_CONTEXT "Software\Classes\.vcwf"
  ${EndIf}
!macroend
