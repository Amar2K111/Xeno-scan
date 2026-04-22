import AsyncStorage from '@react-native-async-storage/async-storage'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useAnalysesSource } from './useAnalysesSource'
import { getFileSize } from '../../utils/functions'

const TEMP_ANALYSIS_PREFIX = "temp_analysis_"

export const useDetails = (guid, options = {}) => {
  const { onError } = options
  const [state, setState] = useState({
    data: null,
    rawData: null,
    isLoading: true,
    error: null,
    isFavorite: false,
    imageSize: null
  })

  const isFetching = useRef(false)

  const { getAnalyseByGuid, updateFavoriteByGuid } = useAnalysesSource()

  const fetchDetails = useCallback(async () => {
    if (!guid) {
      setState(prev => ({ ...prev, isLoading: false, data: null, rawData: null }))
      return
    }
    if (isFetching.current) return

    isFetching.current = true
    setState(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      await new Promise(resolve => setTimeout(resolve, 250))
      let result = null
      try {
        result = await getAnalyseByGuid(guid)
      } catch (remoteErr) {
        console.warn('Remote details fetch failed, trying local temp cache', remoteErr)
      }
      
      let resolvedResult = result
      if (!resolvedResult) {
        try {
          const localRaw = await AsyncStorage.getItem(`${TEMP_ANALYSIS_PREFIX}${guid}`)
          if (localRaw) {
            resolvedResult = JSON.parse(localRaw)
          }
        } catch (e) {
          console.warn('Failed to read local temp analysis cache', e)
        }
      }

      if (!resolvedResult) {
        setState(prev => ({
          ...prev,
          data: null,
          rawData: null,
          isLoading: false
        }))
        return
      }

      const parsedData = typeof resolvedResult === 'string' ? JSON.parse(resolvedResult) : resolvedResult
      if (!parsedData) {
        setState(prev => ({ ...prev, data: null, rawData: null, isLoading: false }))
        return
      }

      let jsonData = parsedData.json
      if (typeof jsonData === 'string') {
        try {
          jsonData = JSON.parse(jsonData)
        } catch (e) {
          console.warn('Failed to parse JSON data', e)
          jsonData = {}
        }
      }
      // Si la DB renvoie déjà un objet (ex. driver SQLite)
      if (typeof jsonData === 'object' && jsonData !== null) {
        parsedData.json = jsonData
      }

      const dataBasic = {
        uri: parsedData.uri,
        brand: parsedData.brand,
        favorite: Boolean(parsedData.favorite),
      }

      const imageSize = parsedData.uri && !parsedData.uri.startsWith('http')
        ? await getFileSize(parsedData.uri).catch(() => null)
        : null;
      setState({
        data: dataBasic,
        rawData: parsedData,
        isLoading: false,
        error: null,
        isFavorite: dataBasic.favorite,
        imageSize
      })
    } catch (error) {
      console.error('Error fetching data details:', error)
      setState(prev => ({
        ...prev,
        error: error,
        isLoading: false
      }))
    } finally {
      isFetching.current = false
    }
  }, [guid])

  const toggleFavorite = useCallback(async () => {
    const newFavoriteState = !state.isFavorite

    try {
      await updateFavoriteByGuid(guid, newFavoriteState)
      setState(prev => ({
        ...prev,
        isFavorite: newFavoriteState,
        data: prev.data ? { ...prev.data, favorite: newFavoriteState } : null
      }))
    } catch (error) {
      console.error('Error updating favorite:', error)
      onError?.()
    }
  }, [guid, state.isFavorite, updateFavoriteByGuid, onError])

  
  

  useEffect(() => {
    fetchDetails()
  }, [fetchDetails])

  return {
    ...state,
    toggleFavorite,
    retryLoading: fetchDetails
  }
}
